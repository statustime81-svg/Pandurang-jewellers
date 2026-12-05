import BrandLoadingState from "../layout/BrandLoadingState";

export default function ContentPageSkeleton() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <BrandLoadingState label="Loading store information" variant="page" />
    </main>
  );
}
