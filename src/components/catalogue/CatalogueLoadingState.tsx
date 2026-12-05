import BrandLoadingState from "../layout/BrandLoadingState";

type Props = { label: string };

export default function CatalogueLoadingState({ label }: Props) {
  return <BrandLoadingState label={label} variant="section" />;
}
