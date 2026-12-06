import { complaintParams } from "@/lib/staticParams";

export const dynamicParams = false;
export const generateStaticParams = complaintParams;

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
