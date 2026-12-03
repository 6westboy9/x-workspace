import { createContext, useContext, type ReactNode } from "react";

export type ComponentLocale = "zh-CN" | "en";
const LocaleContext = createContext<ComponentLocale>("zh-CN");
const chinese = {
  pagination: "分页",
  Close: "关闭",
  "More pages": "更多页码",
  Previous: "上一页",
  Next: "下一页",
  "Go to previous page": "前往上一页",
  "Go to next page": "前往下一页",
  "Rows per page": "每页条数",
  "Command Palette": "命令面板",
  "Search for a command to run...": "搜索要执行的命令…",
  Suggestions: "建议操作",
  Rating: "评分",
  Notifications: "通知",
  "Close toast": "关闭通知",
  "Are you sure?": "确认执行此操作？",
  Delete: "删除",
  Cancel: "取消",
  View: "查看",
  "Open actions": "打开操作菜单",
  "Delete Selected": "删除所选项",
  "Clear selection": "清除选择",
  "Toggle columns": "显示或隐藏列",
  "Select all": "全选",
  "Select row": "选择此行",
  "Type a command or search...": "输入命令或搜索…",
  "No results found.": "未找到结果。",
  "Add tag": "添加标签",
  Add: "添加",
  "Search or create…": "搜索或创建…",
  "No tags found.": "未找到标签。",
  Tags: "标签",
  Reply: "回复",
  Note: "备注",
  "Add note": "添加备注",
  "Internal note": "内部备注",
  Message: "消息",
  "Add an internal note for your team…": "为团队添加内部备注…",
  "Write a reply…": "输入回复…",
  "Remove attachment": "移除附件",
  "Attach file": "添加附件",
  "⌘↵ to send": "按 ⌘↵ 发送",
  "Your avatar": "当前头像",
  "Avatar file": "头像文件",
  "Select avatar": "选择头像",
  "Please choose an image file.": "请选择图片文件。",
  "Image is too large (max 2 MB).": "图片过大，最大支持 2 MB。",
  "Could not read that image. Try another file.":
    "无法读取图片，请选择其他文件。",
  "Upload photo": "上传照片",
  Choose: "选择",
  "Pick from the gallery": "从图库选择",
  "Remove photo": "移除照片",
  "JPG, PNG or GIF — up to 2 MB.": "支持 JPG、PNG 或 GIF，最大 2 MB。",
  "You can upload a maximum of 8 files.": "最多可添加 8 个文件。",
  "Unable to read attachment": "无法读取附件",
  "This article has no content yet.": "本文暂无内容。",
  "Show password": "显示密码",
  "Hide password": "隐藏密码",
  Search: "搜索",
  "Messenger Settings": "消息组件设置",
  Settings: "设置",
  "Toggle theme": "切换主题",
  "Open profile menu": "打开个人菜单",
  Online: "在线",
  Workspace: "工作区",
  Profile: "个人资料",
  "Log out": "退出登录",
  "Buy Now": "立即购买",
  "Customize theme": "定制主题",
  "Unable to open theme documentation.": "无法打开主题文档，请稍后重试。",
  Default: "默认",
  "Refer to the": "参阅",
  documentation: "文档",
  "for detailed theme customization guidance.": "，了解详细的主题定制说明。",
  "Theme settings changed": "主题设置已修改",
  "Theme Customizer": "主题定制",
  "Theme documentation": "主题文档",
  "Reset theme": "重置主题",
  "You have unsaved theme changes": "存在未保存的主题更改",
  "Theme Preset": "主题预设",
  Font: "字体",
  "Color Mode": "颜色模式",
  Radius: "圆角",
  Scale: "缩放",
  Sans: "无衬线",
  Mono: "等宽",
  Serif: "衬线",
  "Brand logo": "品牌标志",
  Home: "首页",
  Messages: "消息",
  Help: "帮助",
  "Live preview": "实时预览",
  "Hide widget": "隐藏组件",
  "Show widget": "显示组件",
  "Search for help": "搜索帮助",
  "Write a message…": "输入消息…",
  Send: "发送",
  "Powered by AIDesk": "由 AIDesk 提供支持",
  "Close messenger": "关闭消息组件",
  "Open messenger": "打开消息组件",
  "Launcher hidden — visitors can’t open the Messenger.":
    "启动器已隐藏，访客无法打开消息组件。",
} as const;
export type ComponentMessage = keyof typeof chinese;

export function ComponentLocaleProvider({
  locale,
  children,
}: {
  locale: ComponentLocale;
  children: ReactNode;
}) {
  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useComponentLocale() {
  const locale = useContext(LocaleContext);
  const english = locale === "en";
  return {
    locale,
    t: (key: ComponentMessage): string => (english ? key : chinese[key]),
    format: {
      range: (start: number, end: number, total: number) =>
        english
          ? `${start}–${end} of ${total}`
          : `第 ${start}–${end} 条，共 ${total} 条`,
      selected: (count: number, noun: string) =>
        english
          ? `${count} ${noun}${count === 1 ? "" : "s"} selected`
          : `已选择 ${count} 项`,
      deleteDescription: (count: number, noun: string) =>
        english
          ? `This will permanently remove ${count} ${noun}${count === 1 ? "" : "s"}. This action cannot be undone.`
          : `将永久删除所选的 ${count} 项，此操作无法撤销。`,
      rating: (value: number, max: number) =>
        english ? `${value} of ${max} stars` : `${value} 分，满分 ${max} 分`,
      stars: (value: number) => (english ? `${value} Stars` : `${value} 星`),
      removeTag: (tag: string) => (english ? `Remove ${tag}` : `移除 ${tag}`),
      createTag: (tag: string) =>
        english ? `Create “${tag}”` : `创建「${tag}」`,
      openAttachment: (name: string) =>
        english ? `Open ${name}` : `打开 ${name}`,
      fileTooLarge: (name: string) =>
        english
          ? `"${name}" exceeds the maximum size of 10 MB.`
          : `「${name}」超过 10 MB 的大小限制。`,
      fileType: (name: string) =>
        english
          ? `"${name}" is not an accepted file type.`
          : `不支持「${name}」的文件类型。`,
      theme: (theme: string) =>
        english
          ? `${theme} theme`
          : `${theme === "dark" ? "深色" : "浅色"}主题`,
      mode: (mode: string) =>
        english
          ? mode[0].toUpperCase() + mode.slice(1)
          : ({ light: "浅色", dark: "深色", system: "跟随系统" }[mode] ?? mode),
      dimension: (value: string) =>
        english
          ? value.toUpperCase()
          : ({ none: "无", sm: "小", md: "中", lg: "大" }[value] ?? value),
    },
  };
}
