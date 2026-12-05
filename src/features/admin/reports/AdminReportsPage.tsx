import {useCallback,useEffect,useState} from "react";
import {BarChart3} from "lucide-react";
import {getLowStockReport,getOverviewReport,getSalesReport} from "../../../services/api/adminReports";
import type {LowStockProduct,OverviewReport,SalesReport} from "../../../types/adminReports";
import {presetRange,type ReportRange} from "./dateRange";
import ReportDateRange from "../../../components/admin/reports/ReportDateRange";
import ReportStatCards from "../../../components/admin/reports/ReportStatCards";
import SalesChart from "../../../components/admin/reports/SalesChart";
import StatusBreakdown from "../../../components/admin/reports/StatusBreakdown";
import RecentOrdersTable from "../../../components/admin/reports/RecentOrdersTable";
import LowStockProducts from "../../../components/admin/reports/LowStockProducts";
import ReportCsvButton from "../../../components/admin/reports/ReportCsvButton";
import ReportSkeleton from "../../../components/admin/reports/ReportSkeleton";
export default function AdminReportsPage(){const initial=presetRange(30);const[range,setRange]=useState<ReportRange>(initial);const[overview,setOverview]=useState<OverviewReport|null>(null);const[sales,setSales]=useState<SalesReport|null>(null);const[lowStock,setLowStock]=useState<LowStockProduct[]>([]);const[loading,setLoading]=useState(true);const[error,setError]=useState("");const[rangeBusy,setRangeBusy]=useState(false);
 const loadOverview=useCallback(async()=>{const[a,b]=await Promise.all([getOverviewReport(),getLowStockReport()]);if(a.error||b.error){setError(a.error??b.error??"Reports could not be loaded.");return;}setOverview(a.data);setLowStock(b.data??[]);},[]);
 const loadSales=useCallback(async(selected:ReportRange,initialLoad=false)=>{if(initialLoad)setLoading(true);else setRangeBusy(true);setError("");const result=await getSalesReport(selected.start,selected.end);if(result.error)setError(result.error);else setSales(result.data);setLoading(false);setRangeBusy(false);},[]);
 useEffect(()=>{void loadOverview();void loadSales(range,true);},[loadOverview,loadSales]);
 function apply(next:ReportRange){setRange(next);void loadSales(next);}
 return <main className="space-y-6"><header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[9px] tracking-[0.2em] text-[#987748]">BUSINESS OVERVIEW</p><h1 className="mt-2 font-display text-3xl text-[#282720] sm:text-4xl">Reports & analytics</h1><p className="mt-2 text-xs text-[#777168]">Review paid sales, order statuses, and stock health.</p></div><div className="flex items-center gap-2"><BarChart3 size={17} className="text-[#987748]"/><ReportCsvButton report={sales}/></div></header>
 <ReportDateRange value={range} onApply={apply}/>{error&&<p role="alert" className="border border-red-200 bg-red-50 p-3 text-xs text-red-800">{error}</p>}{loading?<ReportSkeleton/>:<>{overview&&sales&&<ReportStatCards overview={overview} sales={sales}/>}<section className="border border-[#e8e0d4] bg-white"><div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#eee9e0] px-4 py-3"><div><h2 className="font-display text-xl">Paid sales by day</h2><p className="mt-1 text-[10px] text-[#777168]">Net amount after processed refunds · INR</p></div><p className="text-[10px] text-[#777168]">{sales?.startDate} to {sales?.endDate}{rangeBusy?" · Updating…":""}</p></div><SalesChart daily={sales?.daily??[]}/></section>
 {sales&&<div className="grid gap-4 lg:grid-cols-2"><StatusBreakdown title="Orders by status" rows={sales.orderStatuses}/><StatusBreakdown title="Payments by status" rows={sales.paymentStatuses}/></div>}{overview&&<div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]"><RecentOrdersTable orders={overview.recentOrders??[]}/><LowStockProducts products={lowStock}/></div>}</>}
 </main>;}
