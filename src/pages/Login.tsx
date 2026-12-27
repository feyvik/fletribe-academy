/** @format */

import { useState, type FormEvent } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ThemedLogo } from "../components/Logo";
import { useAuth } from "../lib/auth";
import { usePageMeta } from "../lib/pageMeta";
import { errorText, supabaseConfigured } from "../lib/supabase";

export default function Login() {
  const { profile, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  usePageMeta({
    title: "Sign in · FLE TRIBE Frontend Developer Program",
    description:
      "Sign in to FLE TRIBE's 5-month Frontend Developer Program: HTML, CSS, Bootstrap, JavaScript and React, from your first page to a live app.",
    canonical: "/login",
  });

  if (!loading && profile)
    return <Navigate to={profile.role === "admin" ? "/admin" : "/"} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password)
      return setError("Enter your email and password.");
    setBusy(true);
    setError("");
    try {
      const p = await signIn(email.trim(), password);
      if (p.must_change_password) navigate("/change-password");
      else
        navigate(params.get("next") || (p.role === "admin" ? "/admin" : "/"), {
          replace: true,
        });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    // On large screens the page is exactly one screen tall, so it never scrolls; the photo shrinks to fit.
    <div className="grid min-h-dvh bg-surface lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      <main className="flex flex-col px-6 py-8 sm:px-10 lg:h-dvh lg:overflow-y-auto lg:px-14 lg:py-10">
        <ThemedLogo className="h-10 lg:h-12" />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-extrabold tracking-tight">Sign in</h1>
          <p className="mt-2 text-muted">Pick up where you left off in the Frontend Developer Program.</p>

          {!supabaseConfigured && (
            <p
              className="mt-6 rounded-md bg-fri-soft px-3 py-2 text-sm font-semibold text-fri"
              role="alert">
              The app isn't connected to Supabase yet. Add VITE_SUPABASE_URL
              and VITE_SUPABASE_ANON_KEY to the .env file.
            </p>
          )}

          <form className="mt-8 grid gap-5" onSubmit={onSubmit} noValidate>
            <div className="grid gap-1.5">
              <label htmlFor="email" className="text-sm font-semibold">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-describedby={error ? "login-error" : undefined}
                className="fle-input"
              />
            </div>
            <div className="grid gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  className="-my-2 -mr-2 inline-flex min-h-10 min-w-12 items-center justify-center px-2 text-sm font-semibold text-accent"
                  aria-controls="password"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={error ? "login-error" : undefined}
                className="fle-input"
              />
            </div>

            {error && (
              <p
                id="login-error"
                className="rounded-md bg-fri-soft px-3 py-2 text-sm font-semibold text-fri"
                role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="fle-btn fle-btn-primary fle-btn-lg">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <p className="mt-8 border-t border-line pt-6 text-sm text-muted">
            Accounts are created by FLE TRIBE when you join the program and
            sent to your email. If you haven't received your account details,
            contact <a href="mailto:support@fletribe.org" className="inline-block py-1.5 text-accent underline hover:no-underline">
              support@fletribe.org
            </a>
          </p>
        </div>
      </main>

      {/* The Forge · Learn · Evolve photo from the poster. Its background is this exact purple, so it blends in. */}
      <aside className="hidden min-h-0 p-3 pl-0 lg:block">
        <div className="flex h-full flex-col gap-8 rounded-2xl bg-[#3908c5] p-10 text-white xl:p-14">
          <p className="m-0 max-w-[18ch] shrink-0 font-display text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
            From "what is a browser?" to shipping a React app.
          </p>
          {/* This panel is hidden on small screens, so they get an empty image instead of downloading the photo. */}
          <picture className="contents">
            <source media="(max-width: 1023px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
            <img
              src="/brand/login-photo.webp"
              width={560}
              height={560}
              fetchPriority="high"
              decoding="async"
              alt="FLE TRIBE students learning together on laptops. Forge, Learn, Evolve."
              className="min-h-0 w-full flex-1 object-contain object-left-bottom"
            />
          </picture>
        </div>
      </aside>
    </div>
  );
}
