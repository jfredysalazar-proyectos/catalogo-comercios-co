import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Store, ShoppingBag, Palette, Smartphone, TrendingUp, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">CatálogosCO</span>
          </div>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button>Mi Comercio</Button>
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="ghost">Iniciar Sesión</Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button>Comenzar Gratis</Button>
                </a>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-primary/10 to-background">
        <div className="container max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Tu Catálogo Digital en Colombia
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Crea tu tienda online en minutos. Gestiona productos, recibe pedidos por WhatsApp y acepta pagos en línea.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={getLoginUrl()}>
              <Button size="lg" className="text-lg px-8">
                Crear Mi Catálogo Gratis
              </Button>
            </a>
            <Button size="lg" variant="outline" className="text-lg px-8">
              Ver Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Todo lo que necesitas para vender online
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Store className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Tu Propio Subdominio</CardTitle>
                <CardDescription>
                  Obtén tu URL personalizada: tutienda.manus.space o conecta tu dominio propio
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <ShoppingBag className="h-10 w-10 text-secondary mb-2" />
                <CardTitle>Gestión de Productos</CardTitle>
                <CardDescription>
                  Hasta 5 fotos por producto, categorías, inventario y descripciones generadas con IA
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Palette className="h-10 w-10 text-accent mb-2" />
                <CardTitle>Personalización Total</CardTitle>
                <CardDescription>
                  Colores, logo, banner y marca de agua personalizada para tu marca
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Smartphone className="h-10 w-10 text-primary mb-2" />
                <CardTitle>Checkout por WhatsApp</CardTitle>
                <CardDescription>
                  Tus clientes pueden completar pedidos directamente por WhatsApp
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-10 w-10 text-secondary mb-2" />
                <CardTitle>Pagos en Línea</CardTitle>
                <CardDescription>
                  Integración con MercadoPago y Wompi para recibir pagos digitales
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-accent mb-2" />
                <CardTitle>Gestión de Pedidos</CardTitle>
                <CardDescription>
                  Dashboard completo para administrar pedidos, inventario y clientes
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20">
        <div className="container max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ¿Listo para llevar tu negocio al siguiente nivel?
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Únete a cientos de comercios colombianos que ya venden online
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="text-lg px-8">
              Comenzar Ahora - Es Gratis
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 mt-auto">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2026 CatálogosCO. Hecho con ❤️ en Colombia</p>
        </div>
      </footer>
    </div>
  );
}
