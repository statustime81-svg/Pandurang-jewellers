create index if not exists orders_created_at_report_idx on public.orders(created_at desc);
create index if not exists orders_paid_created_at_report_idx on public.orders(created_at desc) where payment_status in ('paid','partially_refunded');
create index if not exists products_low_stock_report_idx on public.products(stock_quantity,low_stock_threshold);

create or replace function public.admin_sales_analytics(p_start_date date,p_end_date date)
returns jsonb language sql stable security definer set search_path = public as $$
with order_net as (
  select o.id,o.created_at::date as report_day,o.total_amount,o.order_status,o.payment_status,
    case when o.payment_status in ('paid','partially_refunded')
      then greatest(o.total_amount-coalesce(r.refund_amount,0),0) else 0 end as net_paid
  from public.orders o
  left join (
    select p.order_id,sum(rf.amount) as refund_amount
    from public.refunds rf join public.payments p on p.id=rf.payment_id
    where rf.status='processed' group by p.order_id
  ) r on r.order_id=o.id
  where o.created_at >= p_start_date::timestamptz
    and o.created_at < (p_end_date + 1)::timestamptz
), days as (
  select generate_series(p_start_date::timestamp,p_end_date::timestamp,interval '1 day')::date as report_day
), daily as (
  select d.report_day,count(o.id)::bigint as order_count,
    count(o.id) filter (where o.payment_status in ('paid','partially_refunded'))::bigint as paid_order_count,
    coalesce(sum(o.net_paid),0)::numeric(14,2) as revenue
  from days d left join order_net o on o.report_day=d.report_day group by d.report_day order by d.report_day
), totals as (
  select count(*)::bigint as orders,
    count(*) filter (where payment_status in ('paid','partially_refunded'))::bigint as paid_orders,
    coalesce(sum(net_paid),0)::numeric(14,2) as revenue
  from order_net
), order_statuses as (
  select coalesce(jsonb_agg(jsonb_build_object('status',status,'count',count) order by status),'[]'::jsonb) as data
  from (select order_status as status,count(*)::bigint as count from order_net group by order_status) s
), payment_statuses as (
  select coalesce(jsonb_agg(jsonb_build_object('status',status,'count',count) order by status),'[]'::jsonb) as data
  from (select payment_status as status,count(*)::bigint as count from order_net group by payment_status) s
)
select jsonb_build_object(
  'startDate',p_start_date,'endDate',p_end_date,
  'totals',(select to_jsonb(totals) from totals),
  'daily',(select coalesce(jsonb_agg(jsonb_build_object('date',report_day,'orders',order_count,'paidOrders',paid_order_count,'revenue',revenue) order by report_day),'[]'::jsonb) from daily),
  'orderStatuses',(select data from order_statuses),
  'paymentStatuses',(select data from payment_statuses)
);
$$;

create or replace function public.admin_overview_report()
returns jsonb language sql stable security definer set search_path = public as $$
with refund_totals as (
 select p.order_id,sum(r.amount) as amount from public.refunds r join public.payments p on p.id=r.payment_id where r.status='processed' group by p.order_id
), recent as (
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'order_number',q.order_number,'customer_name',q.customer_name,'created_at',q.created_at,'total_amount',q.total_amount,'payment_status',q.payment_status,'order_status',q.order_status) order by q.created_at desc),'[]'::jsonb) as rows
 from (select id,order_number,customer_name,created_at,total_amount,payment_status,order_status from public.orders order by created_at desc limit 10) q
)
select jsonb_build_object(
 'totalOrders',(select count(*) from public.orders),
 'pendingOrders',(select count(*) from public.orders where order_status in ('pending','confirmed','processing')),
 'totalProducts',(select count(*) from public.products),
 'lowStockProducts',(select count(*) from public.products where stock_quantity<=low_stock_threshold),
 'totalCustomers',(select count(*) from public.profiles where role='customer' and is_active=true),
 'paidSales',(select coalesce(sum(greatest(o.total_amount-coalesce(r.amount,0),0)),0) from public.orders o left join refund_totals r on r.order_id=o.id where o.payment_status in ('paid','partially_refunded')),
 'recentOrders',(select rows from recent)
);
$$;
revoke all on function public.admin_sales_analytics(date,date) from public,anon,authenticated;
revoke all on function public.admin_overview_report() from public,anon,authenticated;
grant execute on function public.admin_sales_analytics(date,date) to service_role;
grant execute on function public.admin_overview_report() to service_role;
