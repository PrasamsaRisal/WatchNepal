import SiteDetail from "@/components/SiteDetail";

export const metadata = {
  title: "Site status",
};

export default async function SiteStatusPage({ params }) {
  const { id } = await params;
  return <SiteDetail id={id} />;
}
