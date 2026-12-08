import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Eye, 
  Search,
  Calendar,
  Loader2,
  FileText,
  Send,
  Image as ImageIcon,
  Settings,
  FileEdit,
  ExternalLink,
  X
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import RichTextEditor from "./RichTextEditor";
import GalleryPicker from "./GalleryPicker";
import BlogImageAltFixer from "./BlogImageAltFixer";
import { creditedBlogAuthor } from "@/config/creditedBlogAuthor";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  excerpt: string | null;
  cover_image: string | null;
  status: string;
  language: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
}

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
];

const CATEGORIES = [
  { key: 'tips', name: 'Pro Tips', color: 'bg-amber-500' },
  { key: 'trends', name: 'Industry Trends', color: 'bg-emerald-500' },
  { key: 'guides', name: 'How-To Guides', color: 'bg-blue-500' },
  { key: 'design', name: 'Design Ideas', color: 'bg-pink-500' },
  { key: 'safety', name: 'Safety Standards', color: 'bg-violet-500' },
  { key: 'business', name: 'Business Growth', color: 'bg-cyan-500' },
];

const AdminBlogTab = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [languageFilter, setLanguageFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [lastSavedPost, setLastSavedPost] = useState<{ slug: string; language: string; status: string } | null>(null);
  const [isAltFixerOpen, setIsAltFixerOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    title_en: "", // English title for slug generation
    slug: "",
    content: "",
    excerpt: "",
    cover_image: "",
    status: "draft",
    language: "en",
    category: "",
    seo_title: "",
    seo_description: "",
    seo_keywords: ""
  });

  const fetchPosts = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching posts:", error);
      toast.error("Failed to load articles");
    } else {
      setPosts(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-") // Only keep English letters and numbers
      .replace(/^-|-$/g, "");
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData(prev => ({
      ...prev,
      title,
      // Auto-fill SEO title if empty
      seo_title: prev.seo_title || title
    }));
  };

  const handleEnglishTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title_en = e.target.value;
    setFormData(prev => ({
      ...prev,
      title_en,
      slug: generateSlug(title_en)
    }));
  };

  // Extract category from seo_keywords (first keyword if it matches a category)
  const extractCategoryFromKeywords = (keywords: string | null): string => {
    if (!keywords) return "";
    const keywordList = keywords.split(",").map(k => k.trim().toLowerCase());
    const matchedCategory = CATEGORIES.find(cat => keywordList.includes(cat.key));
    return matchedCategory ? matchedCategory.key : "";
  };

  const openEditor = (post?: BlogPost) => {
    if (post) {
      setEditingPost(post);
      const category = extractCategoryFromKeywords(post.seo_keywords);
      setFormData({
        title: post.title,
        title_en: "", // Extract from slug for display
        slug: post.slug,
        content: post.content || "",
        excerpt: post.excerpt || "",
        cover_image: post.cover_image || "",
        status: post.status,
        language: post.language || "en",
        category: category,
        seo_title: post.seo_title || "",
        seo_description: post.seo_description || "",
        seo_keywords: post.seo_keywords || ""
      });
    } else {
      setEditingPost(null);
      setFormData({
        title: "",
        title_en: "",
        slug: "",
        content: "",
        excerpt: "",
        cover_image: "",
        status: "draft",
        language: "en",
        category: "",
        seo_title: "",
        seo_description: "",
        seo_keywords: ""
      });
    }
    setIsEditorOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error("Enter a title");
      return;
    }

    if (!formData.slug.trim()) {
      toast.error("Enter a slug");
      return;
    }

    setIsSaving(true);

    try {
      // Merge category into seo_keywords
      let finalKeywords = formData.seo_keywords || "";
      if (formData.category) {
        const existingKeywords = finalKeywords.split(",").map(k => k.trim()).filter(k => k);
        // Remove any existing category keywords
        const filteredKeywords = existingKeywords.filter(k => !CATEGORIES.some(cat => cat.key === k.toLowerCase()));
        // Add the selected category at the beginning
        const newKeywords = [formData.category, ...filteredKeywords];
        finalKeywords = newKeywords.join(", ");
      }

      const postData = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        content: formData.content || null,
        excerpt: formData.excerpt || null,
        cover_image: formData.cover_image || null,
        status: formData.status,
        language: formData.language,
        published_at: formData.status === "published" ? new Date().toISOString() : null,
        seo_title: formData.seo_title || null,
        seo_description: formData.seo_description || null,
        seo_keywords: finalKeywords || null
      };

      if (editingPost) {
        const { error } = await supabase
          .from("blog_posts")
          .update(postData)
          .eq("id", editingPost.id);

        if (error) throw error;
        toast.success("Article updated");
      } else {
        const { error } = await supabase
          .from("blog_posts")
          .insert(postData);

        if (error) throw error;
        toast.success("Article created");
      }

      // Store last saved post info for "View Published" button
      setLastSavedPost({
        slug: postData.slug,
        language: postData.language,
        status: postData.status
      });

      setIsEditorOpen(false);
      fetchPosts();
    } catch (error: any) {
      console.error("Error saving post:", error);
      if (error.code === "23505") {
        toast.error("Slug already exists. Use another name");
      } else {
        toast.error("Save failed: " + error.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (post: BlogPost) => {
    if (!confirm(`Delete "${post.title}"?`)) return;

    const { error } = await supabase
      .from("blog_posts")
      .delete()
      .eq("id", post.id);

    if (error) {
      toast.error("Delete failed: " + error.message);
    } else {
      toast.success("Article deleted");
      fetchPosts();
    }
  };

  const handlePublish = async (post: BlogPost) => {
    const newStatus = post.status === "published" ? "draft" : "published";
    
    const { error } = await supabase
      .from("blog_posts")
      .update({ 
        status: newStatus,
        published_at: newStatus === "published" ? new Date().toISOString() : null
      })
      .eq("id", post.id);

    if (error) {
      toast.error("Action failed: " + error.message);
    } else {
      toast.success(newStatus === "published" ? "Article saved; live site release in progress" : "Article unpublished; live site update in progress");
      fetchPosts();
    }
  };

  const handleCoverImageSelect = (url: string) => {
    setFormData(prev => ({ ...prev, cover_image: url }));
    setIsGalleryOpen(false);
  };

  // Helper to extract category from post
  const getPostCategory = (keywords: string | null): string => {
    if (!keywords) return "";
    const keywordList = keywords.split(",").map(k => k.trim().toLowerCase());
    const matchedCategory = CATEGORIES.find(cat => keywordList.includes(cat.key));
    return matchedCategory ? matchedCategory.key : "";
  };

  const getCategoryBadge = (keywords: string | null) => {
    const categoryKey = getPostCategory(keywords);
    if (!categoryKey) return null;
    const category = CATEGORIES.find(cat => cat.key === categoryKey);
    if (!category) return null;
    return (
      <Badge variant="outline" className="text-xs flex items-center gap-1">
        <span className={`w-2 h-2 rounded-full ${category.color}`}></span>
        {category.name}
      </Badge>
    );
  };

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.slug.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;
    const matchesLanguage = languageFilter === "all" || post.language === languageFilter;
    const matchesCategory = categoryFilter === "all" || getPostCategory(post.seo_keywords) === categoryFilter;
    return matchesSearch && matchesStatus && matchesLanguage && matchesCategory;
  });

  const getLanguageLabel = (code: string) => {
    const lang = LANGUAGES.find(l => l.code === code);
    return lang ? `${lang.flag} ${lang.name}` : code;
  };

  // Generate the public blog post URL (always use production domain)
  const PRODUCTION_DOMAIN = 'https://indoorplaygroundsolution.com';
  
  const getBlogPostUrl = (slug: string, language: string) => {
    const langPrefix = language === 'en' ? '' : `/${language}`;
    return `${PRODUCTION_DOMAIN}${langPrefix}/blog/${slug}`;
  };

  // Open blog post in new tab
  const handleViewPost = (slug: string, language: string) => {
    const url = getBlogPostUrl(slug, language);
    window.open(url, '_blank');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return <Badge className="bg-success">Published</Badge>;
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      case "archived":
        return <Badge variant="outline">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Image Alt Fixer Tool */}
      <Collapsible open={isAltFixerOpen} onOpenChange={setIsAltFixerOpen}>
        <Card className="border-amber-200 dark:border-amber-900">
          <CollapsibleTrigger asChild>
            <CardContent className="py-3 cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ImageIcon className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="font-medium text-sm">Image Alt Fixer</p>
                    <p className="text-xs text-muted-foreground">Scan and fix images missing Alt text</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {isAltFixerOpen ? "Collapse" : "Expand"}
                </Badge>
              </div>
            </CardContent>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 border-t">
              <BlogImageAltFixer />
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Select value={languageFilter} onValueChange={setLanguageFilter}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="All languages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All languages</SelectItem>
              {LANGUAGES.map(lang => (
                <SelectItem key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map(cat => (
                <SelectItem key={cat.key} value={cat.key}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${cat.color}`}></span>
                    {cat.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => openEditor()}>
          <Plus className="w-4 h-4 mr-2" />
          New article
        </Button>
      </div>

      {/* Posts List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filteredPosts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== "all" ? "No matching articles" : "No articles. Use the button above to create one"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredPosts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  {/* Thumbnail */}
                  {post.cover_image && (
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      <img 
                        src={post.cover_image} 
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold truncate">{post.title}</h3>
                      <Badge variant="outline" className="text-xs">
                        {getLanguageLabel(post.language)}
                      </Badge>
                      {getCategoryBadge(post.seo_keywords)}
                      {getStatusBadge(post.status)}
                    </div>
                    <p className="text-sm text-muted-foreground truncate mb-2">
                      /{post.slug}
                    </p>
                    {post.excerpt && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Created: {format(new Date(post.created_at), "yyyy-MM-dd HH:mm")}
                      </span>
                      {post.published_at && (
                        <span className="flex items-center gap-1">
                          <Send className="w-3 h-3" />
                          Published: {format(new Date(post.published_at), "yyyy-MM-dd HH:mm")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* External link to view published article */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleViewPost(post.slug, post.language)}
                      title="View article in new tab"
                      className={post.status !== "published" ? "opacity-50" : "text-primary hover:text-primary"}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                    {/* Publish/Unpublish toggle */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handlePublish(post)}
                      title={post.status === "published" ? "Unpublish article" : "Publish article"}
                    >
                      {post.status === "published" ? (
                        <Eye className="w-4 h-4 text-success" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditor(post)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(post)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Editor Dialog - prevent accidental closing */}
      <Dialog open={isEditorOpen} onOpenChange={(open) => {
        // Only allow closing via explicit cancel/save buttons, not external events
        if (!open) {
          console.log("[BlogEditor] Dialog onOpenChange called with false - blocked");
          return;
        }
        setIsEditorOpen(open);
      }}>
        <DialogContent 
          className="max-w-5xl max-h-[95vh] overflow-hidden flex flex-col [&>button:last-child]:hidden"
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle>
              {editingPost ? "Edit article" : "New article"}
            </DialogTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsEditorOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <Tabs defaultValue="content" className="flex-1 overflow-hidden flex flex-col">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="content" className="flex items-center gap-2">
                <FileEdit className="w-4 h-4" />
                Content
              </TabsTrigger>
              <TabsTrigger value="seo" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                SEO settings
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto py-4">
              <TabsContent value="content" className="mt-0 space-y-4">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={handleTitleChange}
                      placeholder="Article title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_en">English title (used for URL) *</Label>
                    <Input
                      id="title_en"
                      value={formData.title_en}
                      onChange={handleEnglishTitleChange}
                      placeholder="English Title for URL"
                    />
                  </div>
                </div>
                
                {/* Slug Display */}
                {creditedBlogAuthor(formData.slug) && (
                  <div className="space-y-2">
                    <Label htmlFor="article-author">Author</Label>
                    <Input id="article-author" value={creditedBlogAuthor(formData.slug)} readOnly />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug (URL) *</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">/blog/</span>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                      placeholder="article-slug"
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Generated from the English title.<strong>Language versions should use the same slug</strong>; the site switches by language automatically.
                  </p>
                </div>

                {/* Cover Image */}
                <div className="space-y-2">
                  <Label>Cover image</Label>
                  <div className="flex gap-4 items-start">
                    {formData.cover_image ? (
                      <div className="relative w-40 h-24 rounded-lg overflow-hidden bg-muted">
                        <img 
                          src={formData.cover_image} 
                          alt="Cover" 
                          className="w-full h-full object-cover"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1"
                          onClick={() => setFormData(prev => ({ ...prev, cover_image: "" }))}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-40 h-24 rounded-lg border-2 border-dashed flex items-center justify-center bg-muted/30">
                        <ImageIcon className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsGalleryOpen(true)}
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Select from gallery
                    </Button>
                  </div>
                </div>

                {/* Excerpt */}
                <div className="space-y-2">
                  <Label htmlFor="excerpt">Excerpt</Label>
                  <Textarea
                    id="excerpt"
                    value={formData.excerpt}
                    onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                    placeholder="Article excerpt for list view..."
                    rows={2}
                  />
                </div>

                {/* Rich Text Content */}
                <div className="space-y-2">
                  <Label>Content</Label>
                  <RichTextEditor
                    content={formData.content}
                    onChange={(html) => setFormData(prev => ({ ...prev, content: html }))}
                    placeholder="Start writing the article..."
                  />
                </div>

                {/* Status, Language and Category */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select 
                      value={formData.status} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Language</Label>
                    <Select 
                      value={formData.language} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, language: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LANGUAGES.map(lang => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.flag} {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Article category</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, category: value === "none" ? "" : value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Uncategorized</SelectItem>
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat.key} value={cat.key}>
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${cat.color}`}></span>
                              {cat.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      Categories are used for front-end filtering and SEO
                    </p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="seo" className="mt-0 space-y-4">
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="seo_title">SEOTitle</Label>
                      <Input
                        id="seo_title"
                        value={formData.seo_title}
                        onChange={(e) => setFormData(prev => ({ ...prev, seo_title: e.target.value }))}
                        placeholder="Search result title (under 60 characters)"
                        maxLength={70}
                      />
                      <p className="text-xs text-muted-foreground">
                        {formData.seo_title.length}/70  chars
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="seo_description">SEODescription</Label>
                      <Textarea
                        id="seo_description"
                        value={formData.seo_description}
                        onChange={(e) => setFormData(prev => ({ ...prev, seo_description: e.target.value }))}
                        placeholder="Search result description (under 160 characters)"
                        rows={3}
                        maxLength={200}
                      />
                      <p className="text-xs text-muted-foreground">
                        {formData.seo_description.length}/200  chars
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="seo_keywords">SEOKeywords</Label>
                      <Input
                        id="seo_keywords"
                        value={formData.seo_keywords}
                        onChange={(e) => setFormData(prev => ({ ...prev, seo_keywords: e.target.value }))}
                        placeholder="Keywords, comma separated"
                      />
                      <p className="text-xs text-muted-foreground">
                        Separate keywords with commas (,)
                      </p>
                    </div>

                    {/* Preview */}
                    <div className="mt-6 p-4 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground mb-2">Search preview:</p>
                      <div className="space-y-1">
                        <p className="text-primary text-lg hover:underline cursor-pointer truncate">
                          {formData.seo_title || formData.title || "Article title"}
                        </p>
                        <p className="text-sm text-success truncate">
                          indoorplaygroundsolution.com/blog/{formData.slug || "article-slug"}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {formData.seo_description || formData.excerpt || "Article description appears here..."}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsEditorOpen(false)}>
              Cancel
            </Button>
            {editingPost && formData.status === "published" && (
              <Button 
                variant="outline" 
                onClick={() => handleViewPost(formData.slug, formData.language)}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                View page
              </Button>
            )}
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingPost ? "Save" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Gallery Picker for Cover Image */}
      <GalleryPicker
        open={isGalleryOpen}
        onOpenChange={setIsGalleryOpen}
        onSelect={handleCoverImageSelect}
      />
    </div>
  );
};

export default AdminBlogTab;
