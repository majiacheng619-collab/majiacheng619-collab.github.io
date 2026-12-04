"""One authentic 2025 iPad Pro M5 surround for every portfolio screen capture."""


def device_frame(content, kind='ipad', compact=None):
    if kind != 'ipad':
        raise ValueError('Portfolio captures require the 2025 iPad Pro M5 surround')
    hardware = 'assets/ipad-pro-m5.d67558d91a2d.jpg'
    # The responsive derivative is only opted into at the root homepage.
    sources = f' srcset="{compact} 1560w, {hardware} 3504w" sizes="(max-width:767px) 115vw, 900px"' if compact else ''
    return (
        '<span class="device-frame device-frame--ipad" data-device-frame="ipad" data-device-model="ipad-pro-2025">'
        f'<img class="ipad-hardware" src="{hardware}"{sources} alt="" aria-hidden="true" width="3504" height="2784" loading="lazy" decoding="async">'
        '<span class="device-frame__screen">' + content + '</span></span>'
    )
