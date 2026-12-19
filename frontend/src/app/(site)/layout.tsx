import { BookingProvider } from "@/components/booking/BookingContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <BookingProvider>
      <Header />
      {children}
      <Footer />
    </BookingProvider>
  );
}
