import { useState, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, Link } from "react-router-dom";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useCurrentUserPermissions, Permission } from "@/hooks/useUserPermissions";
import { useLoadingWatchdog } from "@/hooks/useLoadingWatchdog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Image as ImageIcon, 
  MessageSquare, 
  FileText, 
  LogOut, 
  Loader2,
  ShieldX,
  UserX,
  Inbox,
  Package,
  Palette,
  Users,
  Lock,
  BarChart3
} from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

// Import admin components
import AdminGalleryTab from "@/components/admin/AdminGalleryTab";
import AdminCustomerServiceTab from "@/components/admin/AdminCustomerServiceTab";
import AdminBlogTab from "@/components/admin/AdminBlogTab";
import AdminInquiriesTab from "@/components/admin/AdminInquiriesTab";
import AdminProductsTab from "@/components/admin/AdminProductsTab";
import AdminSiteImagesTab from "@/components/admin/AdminSiteImagesTab";
import AdminUsersTab from "@/components/admin/AdminUsersTab";
import AdminVisitorsTab from "@/components/admin/AdminVisitorsTab";
import { CmsReleaseStatus } from "@/components/admin/CmsReleaseStatus";

const AdminDashboard = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, isAdmin, isLoading: authLoading, checkFailed, signOut } = useAdminAuth();
  const { permissions, isLoading: permLoading, checkFailed: permissionCheckFailed, hasPermission, canAccessBackend } = useCurrentUserPermissions(user?.id, true);
  const [activeTab, setActiveTab] = useState("inquiries");
  const initialLoadDone = useRef(false);

  const loadingTimedOut = useLoadingWatchdog(authLoading || permLoading, 12000);

  // Tab configuration with permission requirements
  const tabs = [
    { key: "inquiries", icon: Inbox, label: "Inquiries", permission: "inquiries" as Permission },
    { key: "visitors", icon: BarChart3, label: "Visitors", permission: "inquiries" as Permission },
    { key: "products", icon: Package, label: "Products", permission: "products" as Permission },
    { key: "site-images", icon: Palette, label: "Site Images", permission: "site_images" as Permission },
    { key: "gallery", icon: ImageIcon, label: "Gallery", permission: "gallery" as Permission },
    { key: "customer-service", icon: MessageSquare, label: "Customer Service", permission: "customer_service" as Permission },
    { key: "blog", icon: FileText, label: "Blog", permission: "blog" as Permission },
    { key: "users", icon: Users, label: "Users", permission: "user_management" as Permission },
  ];

  // Get visible tabs based on permissions - memoize to prevent unnecessary re-renders
  const visibleTabs = useMemo(() => tabs.filter(tab => hasPermission(tab.permission)), [hasPermission]);

  // Track initial load completion
  useEffect(() => {
    if (!authLoading && !permLoading) {
      initialLoadDone.current = true;
    }
  }, [authLoading, permLoading]);

  // Set initial active tab to first available
  useEffect(() => {
    if (!permLoading && visibleTabs.length > 0 && !visibleTabs.find(t => t.key === activeTab)) {
      setActiveTab(visibleTabs[0].key);
    }
  }, [permLoading, visibleTabs, activeTab]);

  // Auto-redirect to login if not authenticated (after loading completes)
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/admin/login", { replace: true });
    }
  }, [authLoading, user, navigate]);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/admin/login");
  };

  const handleSwitchAccount = async () => {
    await signOut();
    navigate("/admin/login");
  };

  // Loading state
  if ((authLoading || (!!user && permLoading)) && !initialLoadDone.current) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Verifying identity...</p>

          {loadingTimedOut && (
            <div className="mt-2 text-center max-w-md">
              <p className="text-sm text-muted-foreground">
                Loading timed out (network or permission request issue). Refresh or sign in again.
              </p>
              <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="outline" onClick={() => window.location.reload()}>
                  Refresh
                </Button>
                <Button onClick={handleSwitchAccount}>
                  Sign in again
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Not logged in - show brief message while redirecting
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <UserX className="w-12 h-12 text-muted-foreground" />
          <p className="text-muted-foreground">
            {checkFailed ? "Sign-in check timed out; you will not be signed out automatically" : "Redirecting to sign in..."}
          </p>
          {checkFailed && (
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh
              </Button>
              <Button onClick={handleSwitchAccount}>Sign in again</Button>
            </div>
          )}
        </div>
      </div>
    );
  }



  // Signed in, but no module has been opened for this account yet.
  if (visibleTabs.length === 0) {
    const accessCheckFailed = checkFailed || permissionCheckFailed;
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldX className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {accessCheckFailed ? "Permission check failed" : "No modules assigned"}
          </h2>
          <p className="text-sm text-muted-foreground mb-4 bg-muted px-3 py-2 rounded-md">
            {user.email}
          </p>
          <p className="text-muted-foreground mb-6">
            {accessCheckFailed
              ? "Unable to load your permissions. This does not mean you lack access; please refresh."
              : "You are signed in, but no modules have been assigned yet"}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="outline" onClick={() => window.location.reload()} className="w-full sm:w-auto">
              Refresh
            </Button>
            <Button onClick={handleSignOut} className="w-full sm:w-auto">
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex min-h-11 shrink-0 items-center gap-2 px-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <img src={logo} alt="Logo" className="h-8" />
            </Link>
            <span className="text-muted-foreground">/</span>
            <h1 className="text-lg font-semibold">Admin</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.email}
            </span>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-wide py-8">
        {(hasPermission('blog') || hasPermission('products')) && <CmsReleaseStatus />}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto mb-8 rounded-lg border border-border bg-card p-1.5">
            {visibleTabs.map(tab => (
              <TabsTrigger key={tab.key} value={tab.key} className="flex min-h-11 shrink-0 items-center gap-2 px-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {hasPermission('inquiries') && (
            <TabsContent value="inquiries" className="mt-0">
              <AdminInquiriesTab />
            </TabsContent>
          )}

          {hasPermission('inquiries') && (
            <TabsContent value="visitors" className="mt-0">
              <AdminVisitorsTab />
            </TabsContent>
          )}

          {hasPermission('products') && (
            <TabsContent value="products" className="mt-0">
              <AdminProductsTab />
            </TabsContent>
          )}

          {hasPermission('site_images') && (
            <TabsContent value="site-images" className="mt-0">
              <AdminSiteImagesTab />
            </TabsContent>
          )}

          {hasPermission('gallery') && (
            <TabsContent value="gallery" className="mt-0">
              <AdminGalleryTab />
            </TabsContent>
          )}

          {hasPermission('customer_service') && (
            <TabsContent value="customer-service" className="mt-0">
              <AdminCustomerServiceTab />
            </TabsContent>
          )}

          {hasPermission('blog') && (
            <TabsContent value="blog" className="mt-0">
              <AdminBlogTab />
            </TabsContent>
          )}

          {hasPermission('user_management') && (
            <TabsContent value="users" className="mt-0">
              <AdminUsersTab />
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
