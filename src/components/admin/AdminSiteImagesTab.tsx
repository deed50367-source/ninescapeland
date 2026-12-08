import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, ImageIcon, RefreshCw, History, Clock, User, Globe, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import GalleryPicker from "./GalleryPicker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";

interface SiteImageConfig {
  id: string;
  config_key: string;
  image_url: string;
  category: string;
  label: string | null;
  description: string | null;
}

interface ImageConfigLog {
  id: string;
  config_key: string;
  old_image_url: string | null;
  new_image_url: string;
  changed_by: string | null;
  changed_at: string;
  user_email: string | null;
}

const STORAGE_URL = `https://gianldlquknsdhfpqqfe.supabase.co/storage/v1/object/public/assets`;

const getFullUrl = (filePath: string): string => {
  if (!filePath) return '/placeholder.svg';
  if (filePath.startsWith('http')) return filePath;
  return `${STORAGE_URL}/${filePath}`;
};

const AdminSiteImagesTab = () => {
  const [configs, setConfigs] = useState<SiteImageConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("hero");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<SiteImageConfig | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [logsOpen, setLogsOpen] = useState(false);
  const [logs, setLogs] = useState<ImageConfigLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchConfigs = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("site_image_config")
      .select("*")
      .order("category")
      .order("config_key");
    
    if (error) {
      toast.error("Failed to load configuration");
      console.error(error);
    } else {
      setConfigs(data || []);
    }
    setIsLoading(false);
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    const { data, error } = await supabase
      .from("site_image_config_logs")
      .select("*")
      .order("changed_at", { ascending: false })
      .limit(50);
    
    if (error) {
      toast.error("Failed to load logs");
      console.error(error);
    } else {
      setLogs(data || []);
    }
    setLogsLoading(false);
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleSelectImage = async (url: string) => {
    if (!editingConfig) return;
    
    // Extract relative path from full URL
    const relativePath = url.replace(`${STORAGE_URL}/`, '');
    const oldImageUrl = editingConfig.image_url;
    
    setSaving(editingConfig.id);
    
    // get current user
    const { data: { user } } = await supabase.auth.getUser();
    
    // Update configuration
    const { error: updateError } = await supabase
      .from("site_image_config")
      .update({ image_url: relativePath })
      .eq("id", editingConfig.id);
    
    if (updateError) {
      toast.error("Save failed");
      console.error(updateError);
      setSaving(null);
      return;
    }
    
    // record activity log
    const { error: logError } = await supabase
      .from("site_image_config_logs")
      .insert({
        config_key: editingConfig.config_key,
        old_image_url: oldImageUrl,
        new_image_url: relativePath,
        changed_by: user?.id,
        user_email: user?.email,
      });
    
    if (logError) {
      console.error("Failed to record log:", logError);
      // do not block the main flow
    }
    
    toast.success("Image updated");
    setConfigs(prev => 
      prev.map(c => c.id === editingConfig.id ? { ...c, image_url: relativePath } : c)
    );
    
    setSaving(null);
    setEditingConfig(null);
    setPickerOpen(false);
  };

  const openPicker = (config: SiteImageConfig) => {
    setEditingConfig(config);
    setPickerOpen(true);
  };

  const openLogs = () => {
    setLogsOpen(true);
    fetchLogs();
  };

  const categories = [
    { value: "hero", label: "Page Hero", description: "Top banner backgrounds on each page", pageLink: null },
    { value: "product", label: "Products Gallery", description: "Product detail page gallery (6 images per product)", pageLink: "/en/products/indoor-playground" },
    { value: "project", label: "Projects", description: "Case showcase on home and project pages", pageLink: "/en/projects" },
    { value: "feature", label: "Feature showcase", description: "Feature section images", pageLink: null },
  ];

  const filteredConfigs = configs.filter(c => c.category === activeCategory);

  // Group product images by type
  const groupedProductConfigs = () => {
    if (activeCategory !== 'product') return null;
    
    const groups: Record<string, SiteImageConfig[]> = {};
    filteredConfigs.forEach(config => {
      // Extract product type, e.g. product.indoorPlayground.2 -> indoorPlayground
      const parts = config.config_key.split('.');
      const productType = parts[1];
      if (!groups[productType]) {
        groups[productType] = [];
      }
      groups[productType].push(config);
    });
    
    // Sort images within each group by sort_order
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => {
        const aOrder = a.config_key.includes('.') ? parseInt(a.config_key.split('.')[2] || '0') : 0;
        const bOrder = b.config_key.includes('.') ? parseInt(b.config_key.split('.')[2] || '0') : 0;
        return aOrder - bOrder;
      });
    });
    
    return groups;
  };

  const productGroups = groupedProductConfigs();

  const productTypeLabels: Record<string, { name: string; pageLink: string }> = {
    indoorPlayground: { name: 'Indoor Playground Gallery', pageLink: '/en/products/indoor-playground' },
    trampolinePark: { name: 'Trampoline Park Gallery', pageLink: '/en/products/trampoline-park' },
    ninjaCourse: { name: 'Ninja Course Gallery', pageLink: '/en/products/ninja-course' },
    softPlay: { name: 'Soft Play Gallery', pageLink: '/en/products/soft-play' },
  };

  // get by config_keylabel
  const getLabelForKey = (key: string) => {
    const config = configs.find(c => c.config_key === key);
    return config?.label || key;
  };
  
  // get image index label
  const getImageOrderLabel = (configKey: string) => {
    const parts = configKey.split('.');
    if (parts.length === 3) {
      return `Image ${parts[2]}`;
    }
    return 'Image 1';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Page image management</h2>
          <p className="text-muted-foreground">Click an image to replace site images</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={openLogs}>
            <History className="w-4 h-4 mr-2" />
            Activity log
          </Button>
          <Button variant="outline" onClick={fetchConfigs}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList className="grid w-full grid-cols-4">
          {categories.map(cat => (
            <TabsTrigger key={cat.value} value={cat.value}>
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map(cat => (
          <TabsContent key={cat.value} value={cat.value} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{cat.label}</CardTitle>
                <CardDescription>{cat.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Product images grouped by type */}
                {cat.value === 'product' && productGroups ? (
                  <div className="space-y-8">
                    {Object.entries(productGroups).map(([productType, images]) => {
                      const typeInfo = productTypeLabels[productType];
                      return (
                        <div key={productType} className="border rounded-lg p-4 bg-muted/20">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-primary">
                              {typeInfo?.name || productType}
                            </h3>
                            {typeInfo?.pageLink && (
                              <a 
                                href={typeInfo.pageLink} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                              >
                                <Globe className="w-3 h-3" />
                                View page location
                              </a>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mb-4">
                            These images appear in the product detail page  "Gallery" gallery area, ordered left to right, top to bottom
                          </p>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                            {images.map(config => (
                              <div
                                key={config.id}
                                className="group relative border rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-all bg-card"
                                onClick={() => openPicker(config)}
                              >
                                {/* Image Preview */}
                                <div className="aspect-video bg-muted relative">
                                  {config.image_url ? (
                                    <img
                                      src={getFullUrl(config.image_url)}
                                      alt={config.label || config.config_key}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        e.currentTarget.src = '/placeholder.svg';
                                      }}
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                      <ImageIcon className="w-8 h-8 opacity-30" />
                                    </div>
                                  )}
                                  
                                  {/* Overlay on hover */}
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    {saving === config.id ? (
                                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                                    ) : (
                                      <div className="text-center text-white">
                                        <ImageIcon className="w-6 h-6 mx-auto mb-1" />
                                        <span className="text-xs">Click to replace</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Label */}
                                <div className="p-2 bg-card text-center">
                                  <span className="text-sm font-medium">{getImageOrderLabel(config.config_key)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* other categories keep the original layout */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredConfigs.map(config => (
                      <div
                        key={config.id}
                        className="group relative border rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                        onClick={() => openPicker(config)}
                      >
                        {/* Image Preview */}
                        <div className="aspect-video bg-muted relative">
                          <img
                            src={getFullUrl(config.image_url)}
                            alt={config.label || config.config_key}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.svg';
                            }}
                          />
                          
                          {/* Overlay on hover */}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            {saving === config.id ? (
                              <Loader2 className="w-8 h-8 text-white animate-spin" />
                            ) : (
                              <div className="text-center text-white">
                                <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                                <span className="text-sm">Click to replace image</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Label */}
                        <div className="p-3 bg-card">
                          <h4 className="font-medium">{config.label || config.config_key}</h4>
                          {config.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {config.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}

                    {filteredConfigs.length === 0 && (
                      <div className="col-span-full text-center py-12 text-muted-foreground">
                        <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No items in this category</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Gallery Picker Dialog */}
      <GalleryPicker
        open={pickerOpen}
        onOpenChange={(open) => {
          setPickerOpen(open);
          if (!open) setEditingConfig(null);
        }}
        onSelect={handleSelectImage}
      />

      {/* Logs Dialog */}
      <Dialog open={logsOpen} onOpenChange={setLogsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Image change history</DialogTitle>
            <DialogDescription>
              View the latest 50 image changes
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[500px] pr-4">
            {logsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : logs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No activity yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {logs.map((log) => (
                  <div key={log.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{getLabelForKey(log.config_key)}</h4>
                        <code className="text-xs text-muted-foreground">{log.config_key}</code>
                      </div>
                      <div className="text-right text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(new Date(log.changed_at), "yyyy-MM-dd HH:mm:ss")}
                        </div>
                        {log.user_email && (
                          <div className="flex items-center gap-1 mt-1">
                            <User className="w-3 h-3" />
                            {log.user_email}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Old image</p>
                        <div className="aspect-video bg-muted rounded overflow-hidden">
                          {log.old_image_url ? (
                            <img
                              src={getFullUrl(log.old_image_url)}
                              alt="Old image"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = '/placeholder.svg';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                              None
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">New image</p>
                        <div className="aspect-video bg-muted rounded overflow-hidden">
                          <img
                            src={getFullUrl(log.new_image_url)}
                            alt="New image"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.svg';
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSiteImagesTab;
