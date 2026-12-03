import { useComponentLocale } from "../../lib/component-locale";
import copy from "./template-copy.json";
import { formatTemplateDate, formatTemplateTime } from "./template-date";

const dictionary: Record<string, string> = copy;

/** Translate display text only; enum values, IDs, URLs and user input stay unchanged. */
export function translateTemplateText(
  value: string,
  locale: "zh-CN" | "en",
): string {
  if (locale === "en") return value;
  if (Object.prototype.hasOwnProperty.call(dictionary, value))
    return dictionary[value];
  const trimmed = value.trim();
  if (Object.prototype.hasOwnProperty.call(dictionary, trimmed))
    return value.replace(trimmed, dictionary[trimmed]);
  const patterns: [RegExp, (...parts: string[]) => string][] = [
    [/^Ask (.+) a question…$/, (name) => `向 ${name} 提问…`],
    [
      /^(\d+) tags across tickets & conversations$/,
      (n) => `共 ${n} 个标签，用于工单和会话`,
    ],
    [
      /^(\d+) (?:person|people) in this workspace$/,
      (n) => `工作区内共有 ${n} 位成员`,
    ],
    [
      /^Average CSAT from ([\d,]+) responses$/,
      (n) => `基于 ${n} 条反馈的平均满意度`,
    ],
    [/^Opened ticket #(\d+)$/, (n) => `创建了工单 #${n}`],
    [
      /^Select (Priority|Type|Assignee)$/,
      (name) => `选择${translateTemplateText(name, locale)}`,
    ],
    [/^(\d+)h(?: (\d+)m)?$/, (h, m) => `${h} 小时${m ? ` ${m} 分钟` : ""}`],
    [/^(\d+)m$/, (m) => `${m} 分钟`],
    [/^“(.+)” already exists$/, (name) => `标签「${name}」已存在`],
    [/^Renamed to “(.+)”$/, (name) => `已重命名为「${name}」`],
    [/^Tag “(.+)” created$/, (name) => `已创建标签「${name}」`],
    [/^Actions for (.+)$/, (name) => `${name} 的操作`],
    [/^(.+) updated$/, (name) => `已在演示中更新「${name}」`],
    [
      /^Invite sent to (.+)$/,
      (email) => `已在演示中添加「${email}」，未发送邀请`,
    ],
    [/^(.+) removed$/, (name) => `已从演示数据中移除「${name}」`],
    [/^Switched to the (.+) plan$/, (name) => `已在演示中切换为 ${name} 套餐`],
    [/^Invoice (.+) downloaded$/, (id) => `已下载演示发票 ${id}`],
    [/^After (\d+) days$/, (days) => `${days} 天后`],
    [/^Add (.+)$/, (label) => `添加${translateTemplateText(label, locale)}`],
    [/^Shared files \((\d+)\)$/, (count) => `共享文件（${count}）`],
    [/^Enforce (.+)$/, (label) => `强制启用 ${label}`],
    [/^(\d+)d$/, (d) => `${d} 天`],
    [/^(\d+)w$/, (w) => `${w} 周`],
    [
      /^ · (Online|Away|Offline)$/,
      (state) => ` · ${translateTemplateText(state, locale)}`,
    ],
    [
      /^#(\d+) · (.+) · (.+)$/,
      (id, priority, type) =>
        `#${id} · ${translateTemplateText(priority, locale)} · ${translateTemplateText(type, locale)}`,
    ],
    [/^(\d+) articles? indexed$/, (n) => `已索引 ${n} 篇文章`],
    [/^(\d+) active$/, (n) => `已启用 ${n} 条`],
    [/^(\d+) articles?$/, (n) => `${n} 篇文章`],
    [/^(\d+) collections?$/, (n) => `${n} 个集合`],
    [/^(\d+) published articles?$/, (n) => `${n} 篇已发布文章`],
    [/^(\d+) of (\d+)$/, (n, all) => `${n} / ${all}`],
    [
      /^You currently appear as (away|online)\.$/,
      (state) => `当前显示为${state === "away" ? "离开" : "在线"}。`,
    ],
    [
      /^This will permanently remove (.+)\. This action cannot be undone\.$/,
      (name) => `将永久移除「${name}」，此操作无法撤销。`,
    ],
    [/^Delete (.+)\?$/, (name) => `删除「${name}」？`],
    [/^Remove (.+)$/, (name) => `移除「${name}」`],
    [/^Edit (.+)$/, (name) => `编辑「${name}」`],
    [/^New (.+)$/, (name) => `新建${translateTemplateText(name, locale)}`],
    [/^(\d+) days?$/, (n) => `${n} 天`],
    [/^(\d+) hours?$/, (n) => `${n} 小时`],
    [/^(\d+) minutes?$/, (n) => `${n} 分钟`],
    [/^(\d+) seconds?$/, (n) => `${n} 秒`],
    [
      /^(\d+) (seconds?|minutes?|hours?|days?|months?|years?) ago$/,
      (n, unit) =>
        `${n} ${({ second: "秒", minute: "分钟", hour: "小时", day: "天", month: "个月", year: "年" } as Record<string, string>)[unit.replace(/s$/, "")]}前`,
    ],
  ];
  for (const [pattern, format] of patterns) {
    const match = value.match(pattern);
    if (match) return format(...match.slice(1));
  }
  return value;
}

export function useTemplateText() {
  const { locale } = useComponentLocale();
  function text(value: string): string;
  function text<T>(value: T): T;
  function text(value: unknown): unknown {
    if (locale === "en") return value;
    if (typeof value === "string") return translateTemplateText(value, locale);
    if (Array.isArray(value))
      return value.map((item) =>
        item && typeof item === "object" && "label" in item
          ? {
              ...item,
              label:
                typeof item.label === "string"
                  ? translateTemplateText(item.label, locale)
                  : item.label,
            }
          : item,
      );
    return value;
  }
  const date = (
    value: unknown,
    options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
  ) => formatTemplateDate(value, locale === "en" ? "en-US" : "zh-CN", options);
  const time = (value: string) =>
    formatTemplateTime(value, locale === "en" ? "en-US" : "zh-CN");
  return Object.assign(text, {
    date,
    time,
    dateTime: (value: string) => `${date(value)} • ${time(value)}`,
  });
}
