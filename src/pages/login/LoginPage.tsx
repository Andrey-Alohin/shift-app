import { LoginForm } from "@/features/auth/ui/LoginForm";
import { DemoPanel } from "./ui/DemoPanel";

export function LoginPage() {
  return (
    <main className="flex min-h-screen">
      <DemoPanel />
      <div className="lg:w-[50%] w-full flex items-center justify-center">
        <LoginForm />
      </div>
    </main>
  );
}
