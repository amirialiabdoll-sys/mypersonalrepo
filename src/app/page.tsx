'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/Icons';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = () => {
    // In a real app, this would trigger the Firebase Google Auth flow.
    // For this demo, we'll simulate a successful login.
    localStorage.setItem('user', JSON.stringify({ name: 'Demo User', email: 'demo@example.com' }));
    router.push('/dashboard/upload');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gradient-to-br from-background to-secondary">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Icons.logo className="h-16 w-16" />
          </div>
          <CardTitle className="font-headline text-4xl font-bold text-primary">GeminiLearn</CardTitle>
          <CardDescription className="pt-2 text-lg">Learn smarter, not harder.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <p className="text-center text-muted-foreground">
              Sign in to upload content and generate AI-powered summaries and quizzes.
            </p>
            <Button
              onClick={handleLogin}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3 text-base"
              size="lg"
            >
              <Icons.google className="mr-2 h-5 w-5" />
              Sign in with Google
            </Button>
          </div>
        </CardContent>
      </Card>
      <footer className="mt-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} GeminiLearn. All rights reserved.</p>
      </footer>
    </main>
  );
}
