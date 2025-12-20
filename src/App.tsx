import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { Toaster } from "./components/ui/sonner";

export function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="grow container mx-auto p-8">
        <HomePage />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}

export default App;
