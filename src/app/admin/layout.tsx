"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  FolderKanban,
  Star,
  FileText,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import Logo from "@/components/Logo";
import ConfirmModal from "@/components/ConfirmModal";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { isAdminEmail } from "@/lib/site";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/content", label: "CMS Content", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(isSupabaseConfigured && path !== "/admin/login");

  useEffect(() => {
    if (!isSupabaseConfigured || path === "/admin/login") {
      setCheckingAuth(false);
      return;
    }
    const client = supabase();
    let mounted = true;

    client.auth.getUser().then(({ data: { user } }) => {
      if (!mounted) return;
      if (!user || !isAdminEmail(user.email)) {
        router.replace("/admin/login");
      } else {
        setCheckingAuth(false);
      }
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      if (!session || !isAdminEmail(session.user?.email)) {
        router.replace("/admin/login");
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [path, router]);

  if (path === "/admin/login") return <>{children}</>;

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-maroon">
        <div className="flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3.5 text-sm font-medium shadow-sm ring-1 ring-maroon/10">
          <Loader2 size={18} className="animate-spin" />
          <span>Verifying admin session…</span>
        </div>
      </div>
    );
  }

  const isActive = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));

  async function confirmLogout() {
    setLoggingOut(true);
    if (isSupabaseConfigured) await supabase().auth.signOut();
    toast.success("Signed out successfully");
    setLoggingOut(false);
    setLogoutOpen(false);
    router.replace("/admin/login");
    router.refresh();
  }

  const NavList = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-white text-maroon shadow-sm"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
      <div className="my-2 border-t border-white/10" />
      <Link
        href="/"
        target="_blank"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
      >
        <ExternalLink size={18} />
        <span>View Storefront</span>
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-cream md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:bg-maroon-dark md:p-5 md:text-white">
        <div className="mb-8 px-1">
          <Logo light />
          <p className="mt-2 text-[11px] tracking-widest text-white/50 uppercase">Admin Studio</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavList />
        </div>
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-maroon-dark px-4 py-3 text-white shadow-sm md:hidden">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-1.5 hover:bg-white/10"
        >
          <Menu size={22} />
        </button>
        <Logo light />
        <Link
          href="/"
          target="_blank"
          aria-label="View storefront"
          className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={19} />
        </Link>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[1px] md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col bg-maroon-dark p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <Logo light />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <NavList onNavigate={() => setMobileOpen(false)} />
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setLogoutOpen(true);
              }}
              className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>

      <ConfirmModal
        open={logoutOpen}
        variant="primary"
        title="Sign out of Admin?"
        message="You will need to sign in again to manage products, categories, and site content."
        confirmText="Sign Out"
        loading={loggingOut}
        onConfirm={confirmLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}
