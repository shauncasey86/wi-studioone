// Keep the admin login out of search indexes (the page itself is a client
// component and can't export metadata).
export const metadata = { robots: { index: false, follow: false } };

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
