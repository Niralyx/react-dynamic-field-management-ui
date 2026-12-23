import { BrowserRouter } from "react-router-dom";
import { FieldEngineProvider } from "./contexts/FieldEngineContext";
import { UIProvider } from "./contexts/UIContext";
import { AppRoutes } from "./routes/AppRoutes";

export function App() {
  return (
    <BrowserRouter>
      <UIProvider>
        <FieldEngineProvider>
          <AppRoutes />
        </FieldEngineProvider>
      </UIProvider>
    </BrowserRouter>
  );
}

export default App;
