import LoginForm from '@/components/auth/login-form';
import Logo from '@/components/logo';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="flex w-full max-w-sm flex-col items-center space-y-6">
        <Logo className="h-12 w-auto" />
        <div className="w-full rounded-lg border bg-card p-6 shadow-sm">
          <h1 className="mb-4 text-center font-headline text-2xl font-bold">
            Selamat Datang
          </h1>
          <LoginForm />
        </div>
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Toko Cepat. All rights reserved.
        </p>
      </div>
    </main>
  );
}
