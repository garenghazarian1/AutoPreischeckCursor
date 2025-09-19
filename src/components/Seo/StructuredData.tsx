export default function StructuredData() {
  const site = "https://www.autopreisscheck.de";
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: site + "/",
    name: "AutoPreisScheck",
    alternateName: "AutoPreischeck",
  };
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AutoPreisScheck",
    alternateName: "AutoPreischeck",
    url: site + "/",
    logo: site + "/icon-512.png",
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
    </>
  );
}
