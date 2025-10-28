import { QueryProvider } from "@/providers/query-provider";
import { UrlShortenerPage } from "@/features/url-shortener/url-shortener-page";

function App() {
  return (
    <QueryProvider>
      <UrlShortenerPage />
    </QueryProvider>
  );
}

export default App;
