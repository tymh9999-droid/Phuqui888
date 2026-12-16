# AI Toolkit của BOSS: Skills, Agents, Connectors

Nguồn: [affaan-m/ECC](https://github.com/affaan-m/ECC), commit `bf100d5` (15/12/2026), giấy phép MIT (xem `LICENSE-ECC`).
Đã kiểm tra an toàn ngày 16/12/2026. Không có mã độc, file chạy được (binary), code bị làm rối, ký tự ẩn hay câu lệnh lừa AI giấu trong file.

## Cấu trúc thư mục

| Thư mục | Dùng cho |
|---|---|
| `.claude/agents/` (19 agent) | **Claude Code**: subagent chuyên môn |
| `ai-toolkit/skill-zips/` (68 file .zip) | Bản lưu duy nhất của skill. Đã tải lên tài khoản Claude (Cowork + Claude Code dùng chung) |
| `ai-toolkit/connectors/mcp-servers.template.json` | Mẫu cấu hình connector (MCP), **chưa bật** |

## Cách cài

**Claude Code, dùng cho mọi dự án:**
```bash
for z in ai-toolkit/skill-zips/*.zip; do unzip -oq "$z" -d ~/.claude/skills/; done
cp .claude/agents/*.md ~/.claude/agents/
```

**Claude.ai / Cowork:** vào Settings → Capabilities → Skills → Upload skill, rồi chọn file `.zip` trong `ai-toolkit/skill-zips/`. Mỗi zip là một skill, nên chỉ tải những cái thật sự cần để Claude đỡ rối.

**Connectors:**
- Claude.ai / Cowork: vào Settings → Connectors để bật connector chính thức (Vercel, GitHub, Cloudflare, Firecrawl… BOSS đã có sẵn nhiều cái).
- Claude Code: chép server cần dùng từ file template vào `.mcp.json`, rồi điền key bằng biến môi trường. **Không bao giờ commit key lên GitHub.**

## Danh sách skill theo mảng

### 1. Social media & Marketing
`content-engine` · `crosspost` · `social-publisher` 🟡 · `short-video-distribution` · `x-api` · `article-writing` · `brand-discovery` · `marketing-campaign` · `seo` · `market-research` · `lead-intelligence` · `email-ops` · `deep-research` · `exa-search`

### 2. Video & Content
`video-editing` · `remotion-video-creation` · `fal-ai-media` · `ui-demo` · `manim-video` · `videodb` · `frontend-slides`

### 3. Website & App
`frontend-patterns` · `frontend-design-direction` · `make-interfaces-feel-better` · `design-system` · `nextjs-turbopack` · `react-patterns` · `react-performance` · `react-native-patterns` · `motion-patterns` · `accessibility` · `backend-patterns` · `api-design` · `postgres-patterns` · `deployment-patterns` · `orch-build-mvp` · `orch-add-feature` · `product-lens` · `product-capability`

### 4. Kiểm thử, trình duyệt & bảo mật web
`e2e-testing` · `browser-qa` · `benchmark` · `production-audit` · `canary-watch` · `web-perimeter-owasp-2025-audit` · `verification-loop`

### 5. Quản lý doanh nghiệp
`customer-billing-ops` · `google-workspace-ops` · `dashboard-builder` · `data-scraper-agent` · `story-lifecycle` · `operator-approval-loop`

### 6. AI Agent: xây hệ thống agent cho mô hình kinh doanh
`agentic-os` · `autonomous-agent-harness` · `agent-harness-construction` · `agent-security-hardening` · `enterprise-agent-ops` · `team-agent-orchestration` · `continuous-agent-loop` · `loop-design-check` · `mcp-server-patterns` · `api-connector-builder` · `search-first` · `blueprint`

### 7. Trading
`llm-trading-agent-security` · `prediction-market-risk-review`

## Agents (`.claude/agents/`)
planner · architect · code-architect · code-reviewer · security-reviewer · typescript-reviewer · react-reviewer · e2e-runner · performance-optimizer · seo-specialist · marketing-agent · chief-of-staff · build-error-resolver · database-reviewer · doc-updater · tdd-guide · silent-failure-hunter · loop-operator · rag-pipeline-reviewer

## Connectors trong template
| Connector | Cần key | Ghi chú |
|---|---|---|
| playwright | – | Microsoft, điều khiển trình duyệt và test web |
| github | GITHUB_PERSONAL_ACCESS_TOKEN | Gói npm cũ; ưu tiên connector GitHub chính thức |
| firecrawl | FIRECRAWL_API_KEY | Cào web (BOSS đã có connector) |
| supabase | đăng nhập | Database cho app |
| vercel | đăng nhập | Deploy website (BOSS đã có) |
| cloudflare-docs / cloudflare-observability | đăng nhập | Cloudflare |
| context7 | – | Tra tài liệu thư viện mới nhất |
| sequential-thinking, memory | – | Gói MCP chính thức, suy luận và ghi nhớ |
| exa-web-search | EXA_API_KEY | Tìm kiếm web |
| magic | – | Thư viện UI Magic UI |
| browserbase | BROWSERBASE_API_KEY | Trình duyệt chạy trên đám mây |
| fal-ai 🟡 | FAL_KEY | Gói cộng đồng, kiểm tra lại trước khi dùng |

## Đã loại bỏ và lý do
- `ito-*`, `ecc-tools-*`, connector `ito-compute` và `nexus`: quảng cáo hoặc dịch vụ trả phí của nhà tài trợ.
- `agent-payment-x402`, `roundhouse-x402`: agent tự thanh toán bằng crypto, rủi ro mất tiền.
- `brand-voice`, `finance-billing-ops`: viết riêng cho thương hiệu ECC.
- Preset Fusion mang thương hiệu "ITO" trong `video-editing`, kèm script Lua cài đặt.
- Hook chạy ngầm của ECC và `continuous-learning-v2`: chạy `claude` ngầm, tốn token.
- Các connector memory hoặc cloud lạ (memxus, omega-memory, token-optimizer, browser-use…).

## Lưu ý an toàn
- 🟡 `social-publisher` cần API key của dịch vụ trả phí bên thứ ba **SocialClaw** (getsocialclaw.com). Dùng tài khoản phụ trước.
- Agent và skill viết email/tin nhắn (`chief-of-staff`, `email-ops`, `lead-intelligence`): luôn **duyệt bản nháp** trước khi gửi.
- Skill về trading: chỉ phân tích, chỉ dùng tài khoản paper. Không cho agent tự đặt lệnh trên tài khoản thật.
- ECC thay đổi liên tục: kiểm tra lại an toàn trước khi cập nhật bản mới.
