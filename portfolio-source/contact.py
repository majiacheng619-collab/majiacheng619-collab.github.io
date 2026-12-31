"""我保留原生联系入口，并提供清楚的复制反馈。"""

from navigation import NEXT
from introductions import PROFILES
from site_shell import page_heading


def build_contact(img, cta):
    languages = ''.join(f'<a href="{p.path}" lang="{p.lang}" hreflang="{p.lang}">{p.label}</a>' for p in PROFILES)
    return (
        '<div class="detail-page contact-page">'
        + page_heading('联系','我想做 AI 产品与智能体应用，','也考虑销售岗位。') +
        '<section class="contact-layout detail-shell" aria-label="联系方式">'
        '<div class="contact-identity"><div class="contact-profile">'+img('assets/portrait-white-960.b8bfe698eef3.webp','马嘉程个人照片',eager=True)+'<div><p class="contact-eyebrow">南昌理工学院 2027 届本科生</p><h2>马嘉程</h2><p class="current-role">多益网络产品策划助理，实习中</p></div></div>'
        '<div class="actions" role="group" aria-label="个人简历">' + cta('resume.pdf', '下载 PDF') +
        '<a class="resume-zip" href="resume.zip" download="马嘉程-个人简历.zip" aria-label="下载简历压缩包，内含同一份 PDF">下载 ZIP</a>'
        '<a class="resume-view more" href="resume.pdf" type="application/pdf" aria-label="在线查看个人简历 PDF">在线查看'+NEXT+'</a></div></div>'
        '<dl class="contact-methods">'
        '<div data-contact-row><dt>邮箱</dt><dd><a href="mailto:19870043434@163.com">19870043434@163.com</a><button class="contact-copy" type="button" data-copy-value="19870043434@163.com" aria-label="复制邮箱" hidden>复制</button><span class="copy-status" role="status" aria-live="polite" data-copy-status></span></dd></div>'
        '<div data-contact-row><dt>手机</dt><dd><a href="tel:19870043434">19870043434</a><button class="contact-copy" type="button" data-copy-value="19870043434" aria-label="复制手机号" hidden>复制</button><span class="copy-status" role="status" aria-live="polite" data-copy-status></span></dd></div>'
        '</dl></section>'
        f'<div class="profile-languages detail-shell" role="group" aria-label="多语言个人简介"><h2>关于我</h2>{languages}</div></div>'
    )
