import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Download, Printer, Mail, Package } from "lucide-react";
import { motion } from "framer-motion";
import Confetti from "react-confetti";

interface OrderData {
  orderId: string;
  items: Array<{
    product: {
      id: string;
      name: string;
      image: string;
      category: string;
    };
    quantity: number;
    metal?: string;
    price: number;
  }>;
  shippingInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentInfo: {
    paymentMethod: string;
    cardNumber?: string;
  };
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  orderDate: string;
}

export default function OrderConfirmationPage() {
  const [, params] = useRoute('/order-confirmation/:orderId');
  const [, setLocation] = useLocation();
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Load order data from localStorage
    const savedOrder = localStorage.getItem('lastOrder');
    if (savedOrder) {
      const order = JSON.parse(savedOrder);
      if (order.orderId === params?.orderId) {
        setOrderData(order);
      }
    }

    // Hide confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, [params?.orderId]);

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleDownloadReceipt = () => {
    if (!orderData) return;
    
    // Generate a simple receipt text file
    const receiptText = generateReceiptText(orderData);
    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Nivara-Luxe-Receipt-${orderData.orderId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEmailReceipt = () => {
    if (!orderData) return;
    
    const subject = `Order Confirmation - ${orderData.orderId}`;
    const body = generateReceiptText(orderData);
    window.location.href = `mailto:${orderData.shippingInfo.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  if (!orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="font-serif text-3xl font-bold mb-4">Order Not Found</h2>
          <p className="text-muted-foreground mb-8">We couldn't find this order</p>
          <Button size="lg" onClick={() => setLocation('/')}>
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {showConfetti && typeof window !== 'undefined' && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            recycle={false}
            numberOfPieces={500}
          />
        </div>
      )}

      <div className="min-h-screen py-8 bg-muted/30 print:bg-white">
        <div className="container px-4 md:px-8 max-w-4xl">
          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8 print:hidden"
          >
            <CheckCircle2 className="h-20 w-20 text-green-500 mx-auto mb-4" />
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-2">
              Order Confirmed! 🎉
            </h1>
            <p className="text-lg text-muted-foreground">
              Thank you for your purchase! Your order has been received.
            </p>
          </motion.div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 justify-center mb-8 print:hidden">
            <Button variant="outline" onClick={handlePrintReceipt} data-testid="button-print">
              <Printer className="h-4 w-4 mr-2" />
              Print Receipt
            </Button>
            <Button variant="outline" onClick={handleDownloadReceipt} data-testid="button-download">
              <Download className="h-4 w-4 mr-2" />
              Download Receipt
            </Button>
            <Button variant="outline" onClick={handleEmailReceipt} data-testid="button-email">
              <Mail className="h-4 w-4 mr-2" />
              Email Receipt
            </Button>
          </div>

          {/* Receipt Card */}
          <Card className="mb-8">
            <CardHeader className="text-center border-b">
              <div className="mb-4 print:block">
                <h2 className="font-serif text-3xl font-bold">Nivara Luxe</h2>
                <p className="text-sm text-muted-foreground">Premium Lab-Grown Diamond Jewelry</p>
              </div>
              <CardTitle className="text-2xl">Order Receipt</CardTitle>
              <p className="text-sm text-muted-foreground">
                Order #{orderData.orderId}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(orderData.orderDate).toLocaleString('en-IN', {
                  dateStyle: 'full',
                  timeStyle: 'short',
                })}
              </p>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* Customer Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide">Shipping Address</h3>
                  <div className="text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">
                      {orderData.shippingInfo.firstName} {orderData.shippingInfo.lastName}
                    </p>
                    <p>{orderData.shippingInfo.address}</p>
                    <p>
                      {orderData.shippingInfo.city}, {orderData.shippingInfo.state} {orderData.shippingInfo.zipCode}
                    </p>
                    <p>{orderData.shippingInfo.country}</p>
                    <p className="mt-2">{orderData.shippingInfo.email}</p>
                    <p>{orderData.shippingInfo.phone}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2 text-sm uppercase tracking-wide">Payment Method</h3>
                  <div className="text-sm text-muted-foreground">
                    <p className="capitalize font-medium text-foreground">
                      {orderData.paymentInfo.paymentMethod === "card" && "Credit/Debit Card"}
                      {orderData.paymentInfo.paymentMethod === "upi" && "UPI Payment"}
                      {orderData.paymentInfo.paymentMethod === "cod" && "Cash on Delivery"}
                    </p>
                    {orderData.paymentInfo.cardNumber && (
                      <p>Card ending in •••• {orderData.paymentInfo.cardNumber.slice(-4)}</p>
                    )}
                    <p className="mt-2 text-green-600 font-medium">✓ Payment Confirmed</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Order Items */}
              <div>
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wide">Order Items</h3>
                <div className="space-y-4">
                  {orderData.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 pb-4 border-b last:border-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg bg-muted print:w-16 print:h-16"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm">{item.product.name}</h4>
                        <p className="text-xs text-muted-foreground">{item.product.category}</p>
                        {item.metal && (
                          <p className="text-xs text-muted-foreground">Metal: {item.metal}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          ₹{item.price.toLocaleString('en-IN')} × {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Order Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{orderData.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium text-green-600">Free</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span className="font-medium">₹{orderData.tax.toLocaleString('en-IN')}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold pt-2">
                  <span>Total Amount Paid</span>
                  <span className="text-primary">₹{orderData.total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Delivery Information */}
              <div className="bg-muted/50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 text-sm">📦 Delivery Information</h3>
                <p className="text-sm text-muted-foreground">
                  Your order will be carefully packaged and shipped within 2-3 business days.
                  Expected delivery: <strong className="text-foreground">
                    {new Date(new Date(orderData.orderDate).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
                      dateStyle: 'long',
                    })}
                  </strong>
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  You will receive a tracking number via email once your order ships.
                </p>
              </div>

              {/* Footer Note */}
              <div className="text-center pt-4 border-t">
                <p className="text-xs text-muted-foreground">
                  Thank you for choosing Nivara Luxe. For any queries, please contact us at support@nivaluxe.com
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  🔒 This is an official receipt from Nivara Luxe
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Continue Shopping */}
          <div className="text-center print:hidden">
            <Button size="lg" onClick={() => setLocation('/collections')} data-testid="button-continue-shopping">
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

// Helper function to generate plain text receipt
function generateReceiptText(order: OrderData): string {
  const lines = [];
  lines.push('='.repeat(60));
  lines.push('NIVARA LUXE - ORDER RECEIPT');
  lines.push('Premium Lab-Grown Diamond Jewelry');
  lines.push('='.repeat(60));
  lines.push('');
  lines.push(`Order ID: ${order.orderId}`);
  lines.push(`Date: ${new Date(order.orderDate).toLocaleString('en-IN')}`);
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push('SHIPPING ADDRESS:');
  lines.push('-'.repeat(60));
  lines.push(`${order.shippingInfo.firstName} ${order.shippingInfo.lastName}`);
  lines.push(order.shippingInfo.address);
  lines.push(`${order.shippingInfo.city}, ${order.shippingInfo.state} ${order.shippingInfo.zipCode}`);
  lines.push(order.shippingInfo.country);
  lines.push(`Email: ${order.shippingInfo.email}`);
  lines.push(`Phone: ${order.shippingInfo.phone}`);
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push('ORDER ITEMS:');
  lines.push('-'.repeat(60));
  
  order.items.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.product.name}`);
    if (item.metal) lines.push(`   Metal: ${item.metal}`);
    lines.push(`   ₹${item.price.toLocaleString('en-IN')} × ${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}`);
    lines.push('');
  });
  
  lines.push('-'.repeat(60));
  lines.push('ORDER SUMMARY:');
  lines.push('-'.repeat(60));
  lines.push(`Subtotal:        ₹${order.subtotal.toLocaleString('en-IN')}`);
  lines.push(`Shipping:        Free`);
  lines.push(`GST (18%):       ₹${order.tax.toLocaleString('en-IN')}`);
  lines.push(`Total Paid:      ₹${order.total.toLocaleString('en-IN')}`);
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push('PAYMENT METHOD:');
  lines.push('-'.repeat(60));
  
  if (order.paymentInfo.paymentMethod === 'card') {
    lines.push(`Credit/Debit Card ending in ${order.paymentInfo.cardNumber?.slice(-4)}`);
  } else if (order.paymentInfo.paymentMethod === 'upi') {
    lines.push('UPI Payment');
  } else {
    lines.push('Cash on Delivery');
  }
  
  lines.push('Payment Status: Confirmed ✓');
  lines.push('');
  lines.push('='.repeat(60));
  lines.push('Thank you for shopping with Nivara Luxe!');
  lines.push('For support: support@nivaluxe.com');
  lines.push('='.repeat(60));
  
  return lines.join('\n');
}
