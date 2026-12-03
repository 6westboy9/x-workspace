import {
  ArrowUpRightIcon,
  CheckIcon,
  HeadsetIcon,
  WorkflowIcon,
} from "lucide-react";
import { projects } from "./project-registry";

export function ProjectLibraryPage() {
  return (
    <div className="project-library-page">
      <section className="library-intro">
        <span className="library-kicker">
          <span className="library-status-dot" />
          可交互的项目样本
        </span>
        <h2>项目模板库</h2>
        <p>为下一个项目，找到一个好起点。</p>
        <span className="text-muted-foreground text-sm leading-6">
          从完整场景中探索布局、交互与组件组合。选择一个项目，直接进入体验。
        </span>
      </section>
      <section className="library-projects" aria-label="可体验项目">
        {projects.map((project) => (
          <article key={project.id} className="library-project-card">
            <div
              className={`library-preview preview-${project.id}`}
              aria-hidden="true"
            >
              {project.id === "customer-support" ? (
                <div className="support-preview">
                  <div className="preview-rail">
                    <HeadsetIcon />
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="preview-inbox">
                    <strong>收件箱</strong>
                    <div className="preview-conversation active">
                      <i>林</i>
                      <span>
                        <b>关于团队协作</b>
                        <small>想了解一下工单分配方式</small>
                      </span>
                      <em />
                    </div>
                    <div className="preview-conversation">
                      <i>陈</i>
                      <span>
                        <b>知识库内容更新</b>
                        <small>新的帮助文章已经准备好</small>
                      </span>
                    </div>
                    <div className="preview-conversation">
                      <i>周</i>
                      <span>
                        <b>谢谢你的解答</b>
                        <small>这个问题已经解决了</small>
                      </span>
                    </div>
                  </div>
                  <div className="preview-reply">
                    <span>客户会话</span>
                    <p>如何让团队协作更顺畅？</p>
                    <p>可以把对话关联到工单，让进展清晰可见。</p>
                    <div>
                      <CheckIcon />
                      已关联工单
                    </div>
                  </div>
                </div>
              ) : (
                <div className="workflow-preview">
                  <div className="preview-run">
                    <WorkflowIcon />
                    任务执行中<span>4 / 6</span>
                  </div>
                  <div className="preview-flow">
                    <span className="done">
                      <CheckIcon />
                      任务规划
                    </span>
                    <i />
                    <span className="done">
                      <CheckIcon />
                      资料检索
                    </span>
                    <i />
                    <span className="current">
                      <WorkflowIcon />
                      内容起草
                    </span>
                  </div>
                  <div className="preview-output">
                    <small>实时输出</small>
                    <b>让每一步协作，都有迹可循。</b>
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              <span className="preview-label">本地交互演示</span>
            </div>
            <div className="library-project-info">
              <div className="library-project-heading">
                <span className="project-icon">
                  <project.icon />
                </span>
                <h3>{project.name}</h3>
              </div>
              <p>{project.description}</p>
              <ul aria-label={`${project.name}功能`}>
                {project.capabilities.map((capability) => (
                  <li key={capability}>{capability}</li>
                ))}
              </ul>
              <a
                className="project-enter"
                href={project.entry}
                aria-label={`进入体验：${project.name}`}
              >
                进入体验
                <ArrowUpRightIcon aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </section>
      <footer className="library-footnote">
        <span>相同的组件底座，不同的场景组织。</span>
        <span>项目切换后，演示会从初始状态重新开始。</span>
      </footer>
    </div>
  );
}
