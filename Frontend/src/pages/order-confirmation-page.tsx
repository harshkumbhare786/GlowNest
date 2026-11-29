import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Download, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, formatDate } from "@/components/store-ui";
import { useShop } from "@/components/shop-provider";
import { formatPrice } from "@/lib/commerce";

export function OrderConfirmationPage() {
  const { orders, hydrated } = useShop();
  const order = orders[0];

  // Check if invoice PDF is available (stored as base64)
  const invoicePdfBase64 = order ? localStorage.getItem(`invoice_pdf_${order.id}`) : null;

  function downloadInvoice() {
    if (!invoicePdfBase64 || !order) return;
    const byteChars = atob(invoicePdfBase64);
    const byteNums = new Array(byteChars.length);
    for (let i = 0; i < byteChars.length; i++) {
      byteNums[i] = byteChars.charCodeAt(i);
    }
    const blob = new Blob([new Uint8Array(byteNums)], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Invoice-${order.id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!hydrated) return <div className="store-container py-12" aria-busy="true"><div className="mx-auto h-72 max-w-2xl animate-pulse bg-muted" /></div>;
  if (!order) return <div className="store-container py-10 md:py-14"><EmptyState icon={<PackageCheck />} title="No order to show yet" copy="When you place an order, its details will be waiting here." action={<Button asChild><Link to="/shop">Explore the collection <ArrowRight /></Link></Button>} /></div>;

  return (
    <div className="store-container max-w-3xl py-10 md:py-16">
      <div className="border-y border-border py-10 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-primary"><Check /></span>
        <span className="eyebrow mt-5">A happy little delivery is on its way</span>
        <h1 className="store-heading mt-3">Thank you, {order.customer.name.split(" ")[0]}.</h1>
        <p className="mt-3 text-sm text-muted-foreground">Your order <strong className="text-foreground">{order.id}</strong> was placed on {formatDate(order.createdAt)}.</p>
        {order.paymentMethod === "Online payment" && (
          <p className="mt-2 text-sm text-primary">✓ Payment confirmed. Invoice sent to your email.</p>
        )}
      </div>
      <div className="grid gap-8 py-8 sm:grid-cols-2">
        <section><h2 className="font-display text-2xl">Delivery details</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{order.customer.name}<br />{order.address.house}, {order.address.street}<br />{order.address.city}, {order.address.state} {order.address.pin}<br />{order.customer.email}<br />{order.customer.phone}</p></section>
        <section><h2 className="font-display text-2xl">Order summary</h2><p className="mt-2 text-sm text-muted-foreground">{order.status} · {order.paymentMethod}</p><div className="mt-3 grid gap-2 border-t border-border pt-3">{order.items.map((item) => <div key={`${item.productId}-${item.name}`} className="flex justify-between gap-3 text-sm"><span>{item.name} × {item.quantity}</span><span className="shrink-0">{formatPrice(item.price * item.quantity)}</span></div>)}</div><div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold"><span>Total paid</span><span>{formatPrice(order.total)}</span></div></section>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        {invoicePdfBase64 && order.paymentMethod === "Online payment" && (
          <Button variant="outline" onClick={downloadInvoice} className="gap-2">
            <Download className="size-4" /> Download Invoice
          </Button>
        )}
        <Button asChild className="w-full sm:w-auto"><Link to="/shop">Continue exploring <ArrowRight /></Link></Button>
      </div>
    </div>
  );
}