# 首页内容去向与验收

本轮按批准方案进行适中视觉提升：公共页面统一标题、按钮、设备卡和横幅；首页12个主分组，其他页面不重排。

| 原内容 | 新分组 | 内容处理 |
|---|---|---|
| HeroSection、GlobalActivityTicker | hero | 原样保留文案与功能 |
| CoreSolutionsSection、PopularCategoriesSection | solutions | 合并视觉背景，所有入口保留 |
| ProductsSection、FeaturedShowcaseSection | equipment | 主产品展示保留；精选内容可展开，挂载后关闭仍保留在DOM |
| FeaturesGridSection、TrampolineFeaturesSection、NinjaFeaturesSection | features | 基础特性直接展示；蹦床、忍者内容可展开 |
| GeoAnswerBlock、QuoteCalculator | procurement | 答案、比较表、来源直接展示；工具规则不改 |
| WhyUsSection、TrustHubLinks、CoreValuesSection | capabilities | 优势和链接保留；价值说明可展开 |
| ProcessSection | process | 六步原顺序和说明保留 |
| ProjectsStatsSection、InteractiveWorldMap | reach | 数据、地图功能保留 |
| ProjectsSection | projects | 案例保留 |
| PartnersSection、TestimonialsSection、EEATSignature | trust | 原内容和作者信息保留，不新增背书 |
| FAQSection | faq | 原问答保留 |
| CTABannerSection、ContactSection | contact | 邀请、表单、联系方式保留 |

原公共锚点 `products`、`quote-calculator`、`contact` 保留。保留现有LazySection机制：下方内容接近视口时挂载，不宣称全部下方内容已进入首次HTML。关闭的新增展开项在其分组加载后始终挂载，不需要点击后再请求正文。

浏览器检查：六语12分组、展开/关闭、唯一H1、无横向溢出；英语/阿语手机；产品、专题、博客、联系页；后台不受play-world视觉作用域影响。137项原有检查通过。现有地图重复key、fetchPriority和面包屑嵌套控制台警告属于既有问题，本轮不重写这些模块。

图片均复用原有图片和视频；新增标题字体为Nunito Sans 800，拉丁WOFF2约14KB，保留OFL许可证；阿语仍用Noto Sans Arabic。正文仍用DM Sans。

正式域名发布结果须单独验收；预览通过不代表正式网站已更新。

补充验收：三个公共锚点实际打开成功；键盘Enter可展开/关闭蹦床说明；减少动效时保留已加载的静态设备图。正式构建通过，按现有发布加载方式捕获六语首页，HTML约85–102KB，均低于125KB。该捕获不含尚未接近视口的延迟分组；不能把“DOM中完整保留”写成“所有内容在首次静态HTML中完整保留”。

GitHub连接回读确认：本轮方案提交23ced85已自动进入旧发布仓库deed50367-source/ninescapeland的main，不再只进入lovable-sync；视觉修改提交及正式发布结果随后单独核对。
