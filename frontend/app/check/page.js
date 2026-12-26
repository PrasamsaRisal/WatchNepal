import CheckSiteResult from "@/components/CheckSiteResult";

export const metadata = {
  title: "Site check",
};

function resolveInput(params) {
  const raw = params.urls ?? params.url;

  if (Array.isArray(raw)) return raw.join("\n");
  return typeof raw === "string" ? raw : "";
}

export default async function CheckPage({ searchParams }) {
  const params = await searchParams;
  return <CheckSiteResult input={resolveInput(params)} />;
}
