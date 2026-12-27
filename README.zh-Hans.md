# 适用于 Aides 的 Dropbox

[English](README.md)

## 概览 {#overview}

浏览一个 Dropbox 私人文件夹，核对历史版本并保存经过验证的文件副本。公开登录仍待注册批准和实测，分发需另行审核。

## 功能 {#features}

- **Dropbox 文件**按名称在当前目录查找。展开条目可查看详情和版本，或发起改名及移动。目录选项可填写相对文件夹 ID 链，清空后返回所选目录。
- **文件传输**支持预览适用格式及指定 PDF 页，下载本地新副本、上传新文件，或单独批准替换指定版本。主机验证文件 ID、Dropbox 修订、文件内容及 [Dropbox 内容哈希](https://docs.dropboxapi.com/dropbox-api/docs/technical-reference/content-hash)。本地摘要采用普通 SHA-256。
- **最近更改**按修改时间从新到旧列出所选文件夹内的直属文件。小号最多显示一个文件，中号（默认）三个，大号六个。在“编辑小组件”中可离线预览虚构的文件名、修改时间和大小，无需读取你的 Dropbox 文件夹。请核对检查时间及状态。断网时可能显示已获准保存的旧快照。点击小组件可回到 Dropbox 文件。定时刷新元数据需另行授权。
- **保存 Dropbox 副本**技能可用英文或简体中文引导操作。聊天无权查询文件夹、读取文件内容或写入。

## 使用入门 {#getting-started}

1. 在获准的宿主中，将组件添加到目标领域。前往“设置 → 账户”发起 Dropbox 登录，确认账户并按需授权。请勿在聊天中粘贴令牌或文件链接。
2. 优先选择[应用文件夹注册方式](https://docs.dropboxapi.com/dropbox-api/docs/oauth)。在 Dropbox 的应用目录下直接新建私人项目文件夹。明确用途并书面同意后，在领域中选择对应顶层目录。完整网盘注册需另审。组件不会自动切换账户或目录。
3. 启用所需操作。打开“Dropbox 文件”，核对绑定，搜索已知文件名。前往“文件传输”，为上传选择主机源文件或目录，另为下载选择输出目录。按需将“最近更改”添加到仪表板。

## 示例 {#examples}

问“把本周报告保存到项目文件夹，保留旧版”。先核对目标并查重。如有重名，先将本地主机上的副本改名或新建子目录。在“文件传输”核对源文件和摘要，选择“上传新副本”，批准前再检查目标。完成后核对已验证回执和新版本。已授权位置间的复制请从“文件”发起。

若明确需要替换，请启用“替换已有文件”，先在当前页选择同名目标，再读取主机文件，核对显示的 ID、版本和摘要后批准“替换指定版本”。冲突时保留草稿，刷新后重新确认。移动和改名没有原子版本锁。若连接中断或结果不明，请先核对回执和 Dropbox 两端内容，切勿直接重试。

## 使用条件 {#requirements}

需要 Aides 0.8.6 或更高版本，两端支持生态服务 v2 及宿主 v1 的服务、文件和同步能力，另需经过审核与签名的 Dropbox 公开客户端、可用账户和网络。登录使用授权码与 PKCE，包内没有凭据。组织策略、套餐限制及网络费用可能适用。组件本身不另收费。

每次最多扫描十页或 1,000 个项目，每页显示至多 100 个，搜索仅过滤这次扫描的结果。版本历史最多取同一文件 ID 的 100 个修订，只展示当前路径内的记录。可能略去共享、挂载、链接或超出范围的项目。部分结果不能证明名称尚未占用。可进入所选目录下五层子目录。传输上限 32 MiB，预览依格式可能更小。“文件”跨位置复制上限 192 KiB。

## 权限 {#permissions}

- 验证账户和浏览目录需要 **account_info.read** 与 **files.metadata.read**。预览及下载另需 **files.content.read**。新建目录、改名及移动另需 **files.content.write**。上传和替换还要回读内容，需要两项内容权限。不提供删除和共享操作。
- 预览需要展示授权。从 Dropbox 下载副本或在“文件”中复制到其他位置，还需要明确允许所选目录的存储用途，并另行批准目标。即使拒绝存储，保留内容读取和展示权限仍可预览。
- 每次传输都需确认来源和目标。本地保存与 Dropbox 上传分别核验。可选的元数据同步需明确批准展示、存储及自动化用途，仅保存所选目录的元数据和私有游标。模型处理、索引、向量存储及自动写入均关闭。
- 若访问受限，请检查账户、领域和组织策略。限流时按提示等待。要撤权，请关闭刷新、解除领域绑定，并在 Aides 账户及 Dropbox 已关联应用中撤销授权。可单独卸载组件。用户文件和独立副本保留。升级及重连后请复核授权。初版无需迁移数据。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。将 AIDES_COMPONENT_CLI 设为[固定版本工具](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020)中 cli/index.mts 的绝对路径，CLI 和 SDK 使用同一版本。按[英文开发步骤](README.md#development)运行检查，使用隔离的调试工作区测试宿主变更。

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

以合成样本预览两个页面和小组件的正常、空、错误和拒绝状态，分别核对中英文。用归档在临时工作区测试授权、撤权与移除。注册前请复核 [Dropbox 开发者指南](https://docs.dropboxapi.com/dropbox-api/docs/developer-resources/developer-guide)和[开发条款](https://www.dropbox.com/developers/reference/tos)。组件不能自行启用未经审核的客户端。

## 参与贡献 {#contributing}

遵循[贡献指南](CONTRIBUTING.md)，提供英文和简体中文，使用合成样本覆盖成功及拒绝场景。禁止提交私有记录或凭据。

## 许可 {#license}

[MIT](LICENSE)。Dropbox 商标归其所有者。页面模式及宿主文件契约改编自采用相同许可的 Aides OneDrive 组件。
