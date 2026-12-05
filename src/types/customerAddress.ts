export type CustomerAddress = {
  id: string;
  user_id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
  created_at?: string;
};

export type CustomerAddressInput = Omit<CustomerAddress, "id" | "user_id" | "created_at">;

export const emptyAddress: CustomerAddressInput = {
  label: "Home", full_name: "", phone: "", address_line1: "", address_line2: null,
  city: "", state: "", pincode: "", country: "India", is_default: false,
};
