import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Store, Palette, Package, Truck } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, Redirect } from "wouter";
import { toast } from "sonner";

export default function StoreSettings() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { data: store, isLoading: storeLoading, refetch } = trpc.store.getMine.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    phone: "",
    email: "",
    address: "",
    whatsapp: "",
    logo: "",
    headerBanner: "",
    primaryColor: "#3b82f6",
    secondaryColor: "#10b981",
    watermarkText: "",
    watermarkEnabled: 1,
  });

  useEffect(() => {
    if (store) {
      setFormData({
        name: store.name || "",
        description: store.description || "",
        phone: store.phone || "",
        email: store.email || "",
        address: store.address || "",
        whatsapp: store.whatsapp || "",
        logo: store.logo || "",
        headerBanner: store.headerBanner || "",
        primaryColor: store.primaryColor || "#3b82f6",
        secondaryColor: store.secondaryColor || "#10b981",
        watermarkText: store.watermarkText || "",
        watermarkEnabled: store.watermarkEnabled || 1,
      });
    }
  }, [store]);

  const updateStoreMutation = trpc.store.update.useMutation({
    onSuccess: () => {
      toast.success("Configuración actualizada");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Error al actualizar");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreMutation.mutate(formData);
  };

  if (authLoading || storeLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !store) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <Store className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="font-bold text-xl">Configuración del Comercio</h1>
        </div>
      </header>

      <main className="container max-w-3xl py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
              <CardDescription>Datos generales de tu comercio</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre del Comercio</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp</Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
                  placeholder="+57 300 123 4567"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Personalización Visual
              </CardTitle>
              <CardDescription>Personaliza los colores y apariencia de tu catálogo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Color Primario</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={formData.primaryColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
                      className="w-16 h-10"
                    />
                    <Input
                      type="text"
                      value={formData.primaryColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Color Secundario</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={formData.secondaryColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, secondaryColor: e.target.value }))}
                      className="w-16 h-10"
                    />
                    <Input
                      type="text"
                      value={formData.secondaryColor}
                      onChange={(e) => setFormData(prev => ({ ...prev, secondaryColor: e.target.value }))}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">URL del Logo</Label>
                <Input
                  id="logo"
                  type="url"
                  value={formData.logo}
                  onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                  placeholder="https://ejemplo.com/logo.png"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="headerBanner">URL del Banner de Encabezado</Label>
                <Input
                  id="headerBanner"
                  type="url"
                  value={formData.headerBanner}
                  onChange={(e) => setFormData(prev => ({ ...prev, headerBanner: e.target.value }))}
                  placeholder="https://ejemplo.com/banner.jpg"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Marca de Agua
              </CardTitle>
              <CardDescription>Protege tus imágenes con marca de agua</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="watermarkText">Texto de Marca de Agua</Label>
                <Input
                  id="watermarkText"
                  value={formData.watermarkText}
                  onChange={(e) => setFormData(prev => ({ ...prev, watermarkText: e.target.value }))}
                  placeholder="© Mi Tienda"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="watermarkEnabled"
                  checked={formData.watermarkEnabled === 1}
                  onChange={(e) => setFormData(prev => ({ ...prev, watermarkEnabled: e.target.checked ? 1 : 0 }))}
                  className="rounded"
                />
                <Label htmlFor="watermarkEnabled" className="cursor-pointer">
                  Habilitar marca de agua en imágenes
                </Label>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Link href="/dashboard" className="flex-1">
              <Button type="button" variant="outline" className="w-full">
                Cancelar
              </Button>
            </Link>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={updateStoreMutation.isPending}
            >
              {updateStoreMutation.isPending ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
