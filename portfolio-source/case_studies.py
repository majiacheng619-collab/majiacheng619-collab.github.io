"""我以真实职责和已确认结果组织案例，把岗位能力放在具体行动之后。"""
from html import escape


CASES = [{'id': 'ecommerce',
  'title': '电商知识付费与用户增长',
  'time': '2022.06—2024.12',
  'role': '项目创始人 · 独立运营',
  'context': '我先教几位高中同学做电商，后来把经验整理成面向在校学生的课程。',
  'actions': [('设计收费方式', '我让学员先赚钱再交学费，并按约定参与经营分红。'),
              ('招募推广伙伴', '我邀请早期学员和朋友推荐新学员。大部分学员由伙伴推荐，伙伴获得六成引荐分成。'),
              ('教学与店铺辅导', '我制作教学视频和操作手册，辅导学员上架、做活动和投放，也负责售后答疑。'),
              ('辅导新店起步', '我辅导的一家新店只上了一个 SKU，当晚获得百余笔已付款订单，期间没有付费投流。')],
  'result': '我从辅导几位同学起步，累计教过近 1,000 名学员。大部分学员来自伙伴推荐，这个项目的累计净利润超过 40 万元。',
  'facts': [('40 万元以上', '该项目累计净利润'), ('近 1,000 人', '累计去重学员'), ('40–50 人', '推广合作伙伴'), ('288 元/人', '教学服务学费')]},
 {'id': 'printing',
  'title': '宿舍打印店',
  'time': '2023.09—2024.12',
  'role': '创办人',
  'context': '我发现校内唯一的打印店离宿舍远，排队时间长，于是在宿舍开店。',
  'actions': [('定价和配送', '我按校内店的四折定价，一份也能送到宿舍。'),
              ('交接经营', '我经营半年多，确认能盈利后交给同学接手并获得分红，毕业前卖掉设备。'),
              ('对接其他业务', '我通过打印服务认识了更多同学，也为电商课程等项目带来了学员。')],
  'result': '我经营的打印店单日最高收益数百元。',
  'facts': [('0.2 元', '黑白打印价格'), ('0.4 元', '彩印价格'), ('1 份起送', '送货上门')]},
 {'id': 'livestream',
  'title': '抖音直播运营',
  'time': '2026.02—2026.09',
  'role': '独立主播 · 内容与用户运营',
  'context': '我独立运营直播间，也办过户外专场。',
  'actions': [('准备直播', '我定主题、做封面、选场地并调试设备。'),
              ('调整内容', '我根据观众反馈改内容和直播形式，也学习适合直播的才艺。'),
              ('维护社群', '我用社群和私信跟进观众反馈。')],
  'result': '我在一场约 1 小时的直播中取得单场最高曝光，并在 2026 年抖音“家乡荣耀季”进入区县 100 强。',
  'facts': [('1 万+', '抖音粉丝'), ('30 万+', '单场最高曝光'), ('日均约 3 小时', '直播时长')]},
 {'id': 'store',
  'title': '韩式炸鸡加盟店',
  'time': '2025.08—2025.11',
  'role': '合伙人 · 开业统筹与线下运营',
  'context': '我与朋友合伙开了一家韩式炸鸡加盟店。',
  'actions': [('筹备开业', '我参与比较加盟品牌、选址和签约，也协调装修与开业安排。'),
              ('采购设备和食材', '我比较批发与网购价格，采购冰箱、空调等设备，并通过美菜采购食材。'),
              ('参与经营', '我参与定价、出餐和卫生维护。')],
  'result': '我和朋友把店开了起来。正式营业后，我继续参与定价、出餐和店内卫生管理。',
  'facts': [('50%', '合伙持股比例')]},
 {'id': 'field',
  'title': '面包挑战活动',
  'time': '2025.07—2025.08 / 2026.10 起',
  'role': '与朋友共同开展 · 策划与执行',
  'context': '我和朋友在南昌办了一场街头面包挑战。',
  'actions': [('定规则和备货', '我参与制定收费、挑战要求和奖励。面包每片成本 1.2 元，每天备货 20 片。'),
              ('组织现场', '我准备物料，向参与者说明玩法，并根据人流换位置。')],
  'result': '我把收费、规则和奖励写在一张海报上，供现场参与者查看。',
  'facts': [('A3 物料', '现场宣传与规则说明'), ('2–3 小时', '通常的当场安排'), ('19.9 元/次', '参与价格')]},
 {'id': 'digital-work',
  'title': '网页游戏策划与产品交付',
  'time': '2026.10 发布游戏并持续迭代',
  'role': '独立策划与验收 · AI 辅助实现',
  'context': '我想把植物成长和资源分配结合起来，做成塔防游戏。',
  'actions': [('设计玩法', '我设计了萌芽、成株和开花三个阶段，并规划植物、敌人和关卡。'),
              ('开发和测试', '我把需求拆成可测试的功能，用 Codex 辅助开发，逐项检查新手引导、暂停和存档。')],
  'result': '我上线了个人网站和《萌芽保卫队》，游戏可以直接在网页里玩。',
  'facts': [('4 个世界', '公开游戏内容'), ('20 个关卡', '完整关卡推进')]}]

def case_section(case, cta):
    e = escape
    facts = ''.join(f'<div><strong>{e(value)}</strong><span>{e(label)}</span></div>' for value, label in case['facts'])
    actions = ''.join(f'<li><h4>{e(title)}</h4><p>{e(copy)}</p></li>' for title, copy in case['actions'])
    links = ''
    if case['id'] == 'livestream': links = cta('honor/index.html#livestream-honor', '查看直播荣誉凭证', True)
    if case['id'] == 'field': links = cta('poster/index.html#evidence-poster', '查看现场海报原件', True)
    if case['id'] == 'digital-work': links = cta('projects/sprout-patrol/index.html#mechanism', '查看成长机制', True) + cta('game/index.html', '打开已发布的游戏', True)
    return f'''<section class="case-study detail-shell" id="{e(case['id'])}" tabindex="-1" aria-labelledby="case-{e(case['id'])}">
<div class="case-overview"><div class="case-heading"><div class="case-byline"><p class="case-meta">{e(case['time'])}<span>{e(case['role'])}</span></p>{copy_link('experience/index.html#' + case['id'], case['title'])}</div><h2 id="case-{e(case['id'])}">{e(case['title'])}</h2></div>
<div class="case-facts case-facts-{len(case["facts"])}">{facts}</div></div>
<div class="case-reading"><div class="star-grid"><article class="star-result"><h3>实际结果</h3><p>{e(case['result'])}</p></article><article class="star-actions"><h3>我做了什么</h3><ol>{actions}</ol></article></div>
<details class="case-context"><summary>项目背景</summary><p>{e(case['context'])}</p></details>
{f'<div class="case-evidence career-evidence"><span>相关作品或凭证</span>{links}</div>' if links else ''}</div></section>'''


PATHS = (
    ('product', '产品与交付', (
        ('digital-work', '网页游戏策划', '从植物成长机制到可以玩的版本'),
        ('printing', '校园服务设计', '我怎样把打印服务送到宿舍'),
        ('field', '活动规则设计', '从现场玩法到实际使用的海报'),
    )),
    ('operations', '运营与增长', (
        ('ecommerce', '电商用户增长', '从教几位同学到辅导近千名学员'),
        ('livestream', '直播内容运营', '独立开播、社群维护与荣誉凭证'),
        ('store', '门店经营', '开业统筹、采购与实际运营'),
    )),
)


def career_paths():
    columns = []
    for key, title, entries in PATHS:
        items = ''.join(
            f'<li><a href="#{escape(anchor)}"><span><strong>{escape(name)}</strong>'
            f'<small>{escape(subtitle)}</small></span></a></li>'
            for anchor, name, subtitle in entries
        )
        columns.append(f'<article class="career-path career-path-{key}"><h3>{escape(title)}</h3><ul>{items}</ul></article>')
    return ('<section class="career-section career-paths detail-shell" id="roles" aria-labelledby="career-path-title" tabindex="-1">'
            '<div class="career-path-intro"><div><h2 id="career-path-title">按求职方向看经历</h2>'
            '<p class="career-intro" id="career-directions">我关注产品、用户与内容运营、电商、新媒体、市场活动、销售商务和管培岗位。</p></div>'
            '<p class="career-status">2027 届本科校招<br/>意向一线及新一线城市</p></div>'
            f'<div class="career-path-grid">{"".join(columns)}</div></section>')


from site_shell import page_heading, copy_link


def build_experience(cta, detail_rows):
    index=[('ecommerce','电商业务'),('printing','校园打印'),('livestream','直播'),('store','门店'),('field','活动'),('digital-work','数字产品')]
    links = ''.join(f'<a href="#{anchor}">{label}</a>' for anchor,label in index)
    result = '<div class="detail-page detail-experience">' + page_heading('实践经历','我做过电商教学、宿舍打印和直播，也从头做了一款网页游戏。')
    result += career_paths()
    result += '<div class="case-index detail-shell"><div class="case-jump" aria-label="经历目录">'+links+'</div></div>'
    result += ''.join(case_section(case,cta) for case in CASES)
    result += detail_rows('skills','工具与工作方法',[
        ('业务与用户','我负责用户咨询、服务交付和推广伙伴对接。'),
        ('产品与开发','我用 ChatGPT、Claude 梳理需求，用 Codex、Claude Code 辅助开发。'),
        ('内容与视觉','我用 Seedream、Seedance、剪映和 Canva 做分镜、视频和视觉物料。'),
        ('办公与数据','我用 Word、PowerPoint 制作文档和演示材料，用 Excel 公式和数据透视表整理数据。')])
    result += detail_rows('education','教育与校园服务',[
        ('南昌理工学院','我是智能制造工程专业的全日制本科在读生（专升本）。<br/>2025.09—2027.07（预计）'),
        ('华东交通大学','我在这里读完铁道信号自动控制专业（专科）。<br/>2022.09—2025.07'),
        ('校园服务','我在两所学校均担任学习委员，负责班级沟通和学习事务。'),
        ('语言证书','我取得了普通话二级甲等。')])
    return result + '</div>'
