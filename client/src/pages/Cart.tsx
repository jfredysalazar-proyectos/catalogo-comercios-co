import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Trash2, Plus, Minus, MessageCircle, CreditCard } from "lucide-react";
import { useState } from "react";
import { useParams } from "wouter";
import { toast } from "sonner";

interface CartItem {
  productId: number;
  quantity: number;
  product: any;
}

export default function Cart() {
  const { slug } = useParams<{ slug: string }>();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [step, setStep] = useState<"cart" | "checkout">("cart");
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingZipCode: "",
    shippingMethodId: "",
    notes: "",
  });

  const { data: store } = trpc.store.getBySlug.useQuery(
    { slug: slug || "" },
    { enabled: !!slug }
  );

  const { data: shippingMethods } = trpc.product.list.useQuery(undefined, {
    enabled: !!store,
  });

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(cents / 100);
  };

  const subtotal = cart.reduce((total, item) => total + (item.product?.price || 0) * item.quantity, 0);
  const shippingCost = 0; // TODO: Calcular según método seleccionado
  const total = subtotal + shippingCost;

  const handleCheckoutWhatsApp = () => {
    if (!formData.customerName || !formData.customerPhone || !formData.shippingAddress) {
      toast.error("Completa todos los campos requeridos");
      return;
    }

    const message = `Hola, me gustaría hacer un pedido:

${cart.map(item => `- ${item.product.name} x${item.quantity} = ${formatPrice(item.product.price * item.quantity)}`).join('\n')}

Subtotal: ${formatPrice(subtotal)}
Envío: ${formatPrice(shippingCost)}
Total: ${formatPrice(total)}

Datos de entrega:
Nombre: ${formData.customerName}
Teléfono: ${formData.customerPhone}
Dirección: ${formData.shippingAddress}
Ciudad: ${formData.shippingCity}
${formData.notes ? `Notas: ${formData.notes}` : ''}`;

    const whatsappNumber = store?.whatsapp?.replace(/\D/g, '') || '';
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${whatsappNumber}?text=${encodedMessage}`, '_blank');
  };

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Catálogo no encontrado</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (step === "cart") {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b py-4 px-4" style={{ backgroundColor: store.primaryColor || '#3b82f6' }}>
          <div className="container max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-white">{store.name}</h1>
          </div>
        </header>

        <main className="container max-w-6xl mx-auto py-8 px-4">
          <h2 className="text-3xl font-bold mb-8">Tu Carrito</h2>

          {cart.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <p className="text-muted-foreground mb-4">Tu carrito está vacío</p>
                <Button asChild>
                  <a href={`/${slug}`}>Volver al Catálogo</a>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cart.map((item) => (
                  <Card key={item.productId}>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.product.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {formatPrice(item.product.price)} c/u
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setCart(cart.map(i =>
                                i.productId === item.productId
                                  ? { ...i, quantity: Math.max(1, i.quantity - 1) }
                                  : i
                              ));
                            }}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setCart(cart.map(i =>
                                i.productId === item.productId
                                  ? { ...i, quantity: i.quantity + 1 }
                                  : i
                              ));
                            }}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-right min-w-[100px]">
                          <p className="font-semibold">
                            {formatPrice(item.product.price * item.quantity)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setCart(cart.filter(i => i.productId !== item.productId))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Resumen del Pedido</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 border-b pb-4">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatPrice(subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Envío</span>
                        <span>{formatPrice(shippingCost)}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => setStep("checkout")}
                    >
                      Continuar al Checkout
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b py-4 px-4" style={{ backgroundColor: store.primaryColor || '#3b82f6' }}>
        <div className="container max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-white">{store.name}</h1>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto py-8 px-4">
        <h2 className="text-3xl font-bold mb-8">Checkout</h2>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información de Entrega</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre Completo *</Label>
                  <Input
                    id="name"
                    value={formData.customerName}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono/WhatsApp *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Dirección *</Label>
                <Input
                  id="address"
                  value={formData.shippingAddress}
                  onChange={(e) => setFormData(prev => ({ ...prev, shippingAddress: e.target.value }))}
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Ciudad</Label>
                  <Input
                    id="city"
                    value={formData.shippingCity}
                    onChange={(e) => setFormData(prev => ({ ...prev, shippingCity: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Departamento</Label>
                  <Input
                    id="state"
                    value={formData.shippingState}
                    onChange={(e) => setFormData(prev => ({ ...prev, shippingState: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zip">Código Postal</Label>
                  <Input
                    id="zip"
                    value={formData.shippingZipCode}
                    onChange={(e) => setFormData(prev => ({ ...prev, shippingZipCode: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas Adicionales</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Instrucciones especiales para la entrega..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Resumen del Pedido</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span>{item.product.name} x{item.quantity}</span>
                  <span>{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Envío</span>
                  <span>{formatPrice(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setStep("cart")}
            >
              Volver al Carrito
            </Button>
            <Button
              className="flex-1 gap-2"
              onClick={handleCheckoutWhatsApp}
            >
              <MessageCircle className="h-4 w-4" />
              Confirmar por WhatsApp
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
