"""Work, evidence and dates are sourced from the owner's résumé and shipped games."""
from html import escape
from optics.generate_field import COLS, ROWS, FRAMES, FRAME_SIDE
from navigation import CAREER, CASES, AWARD, POSTER, PLAY, TOWER, NEXT, link
from site_shell import copy_link


STORIES = {
    'ecommerce': (
        '电商知识付费', '2022.06 – 2024.12', '创始人，独立运营',
        '我先教几位高中同学开店，等他们盈利后再收学费。除了学费，我还参与店铺的经营分红。',
        [('40 万元以上', '该项目累计净利润'), ('近 1,000 人', '累计去重学员'),
         ('40–50 人', '推广合作伙伴'), ('288 元/人', '教学服务学费')],
        '我如何辅导近千名学员',
        ['我把上架、报名活动和投放的步骤录成视频，配上操作手册，再逐家答疑。',
         '我邀请早期学员和朋友做推广伙伴，每笔引荐他们分得六成。后来，大部分学员都来自伙伴推荐。',
         '我辅导过一家新店，只上架一款商品，没有付费投流，当晚就收到了百余笔已付款订单。'],
        []),
    'livestream': (
        '抖音直播运营', '2026.02 – 2026.09', '独立主播，负责内容与用户运营',
        '从室内直播到户外专场，我自己定主题、做封面、调设备。曝光最高的那场，播了约一小时。',
        [('30 万+', '单场最高曝光'), ('1 万+', '抖音粉丝')],
        '从观众反馈到下一场直播',
        ['我每天直播约 3 小时。下播后，我通过社群和私信收集反馈，调整下一场的内容和形式。',
         '2026 年，我在抖音“家乡荣耀季”进入青山湖区 100 强。'],
        [('查看荣誉凭证', AWARD+'#livestream-honor')]),
    'printing': (
        '宿舍打印店', '2023.09 – 2024.12', '创办人',
        '校内打印店离宿舍远，排队也久。我在宿舍开了家打印店，一份也送上门。',
        [('0.2 元', '黑白每张'), ('0.4 元', '彩印每张')],
        '定价与交接',
        ['我的定价约为校内店的四折，单日最高收益数百元。',
         '经营半年多后，我把生意交给同学，继续参与分红。毕业前，我卖掉了设备。'],
        []),
    'store': (
        '韩式炸鸡店', '2025.08 – 2025.11', '合伙人，负责门店运营',
        '我和朋友合开了一家韩式炸鸡加盟店。从选址、签约、装修到正式营业，我都参与其中。',
        [('50%', '个人持股比例')],
        '采购与日常经营',
        ['买冰箱、空调前，我比较了批发和网购价格。食材通过美菜采购。',
         '开业后，我参与定价、出餐和店内卫生管理。'], []),
    'field': (
        '面包挑战', '2025.07 – 2025.08，2026.10 起', '共同策划与执行',
        '我和朋友在南昌办街头挑战，把收费、规则和奖励写进一张 A3 海报。',
        [('19.9 元', '每次挑战'), ('20 片', '每日备货')],
        '一场挑战如何进行',
        ['每片面包成本为 1.2 元。我准备物料、讲解玩法，根据人流调整摊位。每场通常持续 2 至 3 小时。'],
        [('查看现场海报', POSTER)]),
    'digital-work': (
        '网页游戏策划', '狂疯水世界 V11', '个人游戏项目',
        '我从 0 到 1 独立完成《狂疯水世界》的策划、开发与运营。开局时，玩家可以买船出海，也可以游进港口，把钱留给装备。',
        [('3 张地图', '狂疯水世界'), ('20 个关卡', '萌芽保卫队')],
        '我怎样设计游戏里的选择',
        ['我将枪械、胸挂、口袋、背包和安全箱分开。一块金砖只占 850 毫升，却重 12.5 公斤。背包还有空间，人可能已经超重。',
         '在手机上，一根手指推着摇杆，另一根手指却没法换弹。我用 Codex 辅助修复了触控冲突，再用双指同时操作来复测。发布网页版时，我编写了玩法手册，验证了旧存档能在 V11 继续使用。',
         '2026 年 10 月，我发布了《萌芽保卫队》。植物从萌芽、成株到开花，玩家得选好时机，决定是补上防线，还是等一株植物长成。'],
        [('玩狂疯水世界', PLAY), ('玩萌芽保卫队', TOWER)]),
}

VISUALS = {
    'livestream': ('microphone', '黑色麦克风的金属网罩'),
    'printing': ('printing', '旋转展开的蓝白纸张'),
    'store': ('store', '红色外带餐盒与韩式炸鸡'),
    'field': ('toast', '向上叠起的面包片'),
    'digital-work': ('vessel', '狂疯水世界中的橙色拖船'),
}


def course_art(img):
    # The poster is complete on its own. Only motion-capable clients fetch frames.
    pages=' '.join(f'story-lesson-{i}.webp' for i in range(FRAMES//(COLS*ROWS)))
    return f'''<div class="course-film" data-sequence="{pages}">
{img('assets/story-lesson.webp','电商课程概念图，打开的蓝色套盒中放着操作手册和笔','course-poster',eager=True)}
<canvas width="{FRAME_SIDE}" height="{FRAME_SIDE}" hidden aria-hidden="true"></canvas>
</div>'''


def story(key, img):
    title, time, role, intro, metrics, summary, notes, links = STORIES[key]
    dark = key in ('livestream','field')
    if key=='ecommerce':
        visual=course_art(img)
    else:
        source, alt=VISUALS[key]
        visual=img('assets/story-'+source+'.webp', alt, 'case-art')
    facts=''.join(f'<div><strong>{value}</strong><span>{name}</span></div>' for value,name in metrics)
    paragraphs=''.join(f'<p>{escape(note)}</p>' for note in notes)
    evidence=''.join(link(name,href,'case-link') for name,href in links)
    return f'''<section id="{key}" aria-labelledby="case-{key}" class="case-study{' case-night' if dark else ''}">
 <div class="case-layout detail-shell">
  <header class="case-heading">
   <div class="case-byline"><p class="case-meta">{time}</p>{copy_link(CAREER+'#'+key,title)}</div>
   <h2 id="case-{key}">{title}</h2><p class="case-role">{role}</p>
  </header>
  <div class="case-media">{visual}</div>
  <div class="case-reading">
   <p class="case-lead">{intro}</p>
   <h3 class="sr-only">项目成果</h3><div class="case-facts">{facts}</div>
   <details class="case-notes"><summary><h3>{summary}</h3>{NEXT}</summary><div>{paragraphs}</div></details>
   {f'<div class="case-evidence">{evidence}</div>' if links else ''}
  </div>
 </div>
</section>'''


def build_experience(cta, detail_rows, img):
    order=[href.rsplit('#',1)[-1] for _,href in CASES]
    if list(STORIES) != order:
        raise ValueError('Navigation and case order must match')
    topics=('电商','直播','打印','门店','活动','游戏')
    jumps=''.join(f'<a href="#{key}" aria-label="{label}，{STORIES[key][0]}">{label}</a>'
                  for key,label in zip(order,topics,strict=True))
    intro='''<section class="career-intro detail-shell" id="roles" aria-labelledby="career-title">
<h1 id="career-title">实践经历</h1>
<div><p class="career-direction">我想做 AI 产品，尤其是智能体应用。</p>
<p class="career-status"><span>2027 届本科生，意向一线及新一线城市。</span><span>也考虑销售岗位。</span></p></div></section>'''
    internship='''<section class="placement" id="internship" aria-labelledby="placement-title">
<div class="detail-shell placement-body">
 <div class="placement-company">
  <p class="placement-status">实习中</p><h2 id="placement-title"><span class="sr-only">多益网络</span><img src="assets/duoyi.a37aeb661201.png" alt="" width="240" height="62" loading="lazy" decoding="async"></h2>
 </div>
 <div class="placement-details">
  <p class="placement-role">产品策划助理</p>
  <p class="placement-dates"><time datetime="2026-12-24">2026.12.24</time> 至今，预计 <time datetime="2027-03-23">2027.03.23</time> 结束</p>
  <p class="placement-focus">我参与云端智能体（Agent）的功能验证。团队方向包括智能体自迭代。我按用户反馈复测问题，核对改动是否符合需求，再把测试凭证和改进建议交给开发人员或主策划验收。</p>
 </div>
</div></section>'''
    index=f'<div class="case-index"><nav class="case-jump" aria-label="经历目录">{jumps}</nav></div>'
    rows=detail_rows('education','教育经历',[
        ('南昌理工学院','智能制造工程，全日制本科在读（专升本）<br>2025.09 – 2027.07（预计）'),
        ('华东交通大学','铁道信号自动控制，专科<br>2022.09 – 2025.07'),
        ('校园服务','我在两所学校都担任学习委员，负责班级沟通和学习事务。')])
    rows+=detail_rows('skills','工具与技能',[
        ('AI 辅助开发','我把玩法拆成能逐项验证的需求，用 Codex 和 Claude Code 辅助开发，按玩家的操作顺序复测。'),
        ('内容制作','我写脚本、设计分镜，用 Seedream 和 Seedance 生成素材，再用剪映配音、加字幕，发布了 3 支 AI 叙事短视频。'),
        ('办公与数据','我用 Excel 做查找匹配和数据透视，用 PowerPoint 整理方案，用 Canva 做活动物料。'),
        ('语言','普通话二级甲等。')])
    return ('<div class="detail-page detail-experience">'+intro+internship+'<div class="case-stories">'+index+
            ''.join(story(key,img) for key in order)+'</div>'+rows+'</div>')
