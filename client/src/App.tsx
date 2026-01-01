import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import CreateStore from "./pages/CreateStore";
import Products from "./pages/Products";
import ProductForm from "./pages/ProductForm";
import PublicCatalog from "./pages/PublicCatalog";
import Cart from "./pages/Cart";
import StoreSettings from "./pages/StoreSettings";
import Orders from "./pages/Orders";
import Categories from "./pages/Categories";
import ProductDetail from "./pages/ProductDetail";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/store/create" component={CreateStore} />
      <Route path="/dashboard/products" component={Products} />
      <Route path="/dashboard/products/new" component={ProductForm} />
      <Route path="/dashboard/products/:id/edit" component={ProductForm} />
      <Route path={"/dashboard/orders"} component={Orders} />
      <Route path={"/dashboard/categories"} component={Categories} />
      <Route path={"/dashboard/settings"} component={StoreSettings} />
      <Route path="/:slug/product/:productId" component={ProductDetail} />
      <Route path="/:slug/cart" component={Cart} />
      <Route path="/:slug" component={PublicCatalog} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
