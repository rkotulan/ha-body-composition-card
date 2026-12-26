"""Run against the distribution file with artificial HA data only."""

import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
bundle = root / "dist/ha-body-composition-card.js"
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("TEST_BROWSER"))
    page = browser.new_page(viewport={"width": 1100, "height": 1080})
    page.set_default_timeout(3200)
    page.clock.set_fixed_time("2026-03-19T08:30:00Z")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda dialog: dialog.accept())
    page.set_content(
        """<style>body{margin:0;padding:16px;background:#eef3f6;font:16px/1.4 Arial,sans-serif;--primary-text-color:#172c3c;--secondary-text-color:#526675;--card-background-color:#fff;--primary-color:#047a74}ha-card{border-radius:24px}body.dark{background:#12171f;--primary-text-color:#f0f3f8;--secondary-text-color:#adbccc;--card-background-color:#1e2631}ha-icon{display:inline-flex;width:var(--mdc-icon-size,20px);height:var(--mdc-icon-size,20px);flex-shrink:0}svg{display:block}</style>"""
    )
    if os.getenv("CARD_PREVIEW"):
        page.add_script_tag(path=str(root / ".local/icons.js"))
    page.add_script_tag(path=str(bundle))
    page.add_script_tag(path=str(root / "tests/fixture.js"))
    page.add_script_tag(path=str(bundle))
    assert page.evaluate("window.customCards.length") == 1
    assert page.locator(".dot").count() == 14
    assert "sensor.sam_weight" not in page.evaluate("window.lastRequest")

    def fits():
        assert page.evaluate(
            "document.documentElement.scrollWidth <= window.innerWidth"
        )
        assert page.evaluate(
            "card.shadowRoot.querySelector('main').scrollWidth<=card.clientWidth+1"
        )

    fits()
    preview = os.getenv("CARD_PREVIEW")
    if preview:
        page.locator("body").screenshot(path=str(root / "docs/overview.png"))
    page.locator(".plot").focus()
    page.keyboard.press("ArrowLeft")
    assert "73.67" in page.locator(".tooltip").inner_text()
    page.locator(".stat").first.click()
    assert page.evaluate("opened") == "sensor.alex_pulse"
    page.locator("[data-days='7']").click()
    assert page.locator(".dot").count() == 7
    page.evaluate("card.hass={...device,language:'cs'};document.body.className='dark'")
    page.get_by_text("Poslední vážení", exact=True).wait_for()
    assert "73,55" in page.locator(".weight").inner_text()
    page.set_viewport_size({"width": 390, "height": 850})
    fits()
    if preview:
        page.locator("body").screenshot(path=str(root / "docs/mobile-cs.png"))
    # A sensor can be unknown after a restart. Keep the date of the
    # last recorded weigh-in, even when today's chart is empty.
    page.evaluate("""() => {
      const stale = {...states, 'sensor.alex_weight': {
        ...states['sensor.alex_weight'], state:'unknown'
      }};
      card.hass = {...device, language:'cs', states:stale,
        async callApi(){return data.map(rows=>rows.slice(0, -2))}};
    }""")
    page.locator("[data-reload]").first.click()
    page.locator("[data-days='1']").click()
    assert page.locator(".dot").count() == 0
    assert "73,62" in page.locator(".weight").inner_text()
    assert "Poslední vážení z historie" in page.locator(".graph .stamp").first.inner_text()
    assert "%" not in page.locator("[data-entity='sensor.alex_muscle']").inner_text()
    page.evaluate("""() => {
      card.hass = {...device, states:{...states,
        'sensor.alex_weight':{...states['sensor.alex_weight'],state:'unavailable'}
      }};
    }""")
    assert "Last weigh-in from history" in page.locator(".graph .stamp").first.inner_text()
    page.locator("[data-person='1']").click()
    assert "157.20" in page.locator(".weight").inner_text()
    assert "from history" not in page.locator(".graph .stamp").first.inner_text()
    page.locator("[data-person='0']").click()
    assert "73.55" in page.locator(".weight").inner_text()
    page.evaluate("card.hass={...device,language:'cs'}")
    assert "73,55" in page.locator(".weight").inner_text()
    assert "z historie" not in page.locator(".graph .stamp").first.inner_text()
    page.locator("[data-days='7']").click()
    page.locator("[data-person='1']").click()
    assert "157,20" in page.locator(".weight").inner_text()
    assert "lb" in page.locator(".weight").inner_text()
    assert page.locator(".stat").count() == 0
    assert page.locator(".dot").count() == 1
    page.evaluate(
        """() => {window.slow=null;card.hass={...device,callApi:()=>new Promise(resolve=>window.slow=resolve)};card.setConfig(sample)}"""
    )
    page.evaluate("card.hass=device")
    page.locator("[data-person='2']").click()
    page.evaluate("slow(data)")
    assert "61.48" in page.locator(".weight").inner_text()
    page.evaluate(
        """card.hass={...device,async callApi(){throw Error()}};card.setConfig({...sample,title:'<i>Safe</i>'})"""
    )
    page.locator(".graph button.link").wait_for()
    assert page.locator("h1").inner_text() == "<i>Safe</i>"
    page.evaluate("""() => {
      card.remove();document.body.className='';
      const C=customElements.get('body-composition-card');
      const ed=window.ed=C.getConfigElement();ed.hass=device;
      ed.setConfig({type:'custom:body-composition-card',...C.getStubConfig()});
      ed.addEventListener('config-changed',ev=>{window.conf=ev.detail.config;ed.setConfig(ev.detail.config)});
      document.body.append(ed)
    }""")
    page.locator("[data-field=name]").fill("Demo")
    page.locator("[data-field=name]").blur()
    weight = page.locator("#field-weight")
    weight.fill("morning")
    page.locator("[data-option='sensor.alex_weight']").click()
    assert page.evaluate("conf.profiles[0].weight") == "sensor.alex_weight"
    page.locator("#metrics summary").click()
    page.locator("#field-fat").fill("alex fat")
    page.locator("#field-fat").press("Enter")
    assert page.evaluate("conf.profiles[0].fat") == "sensor.alex_fat"
    page.locator("#metrics summary").click()
    if preview:
        page.locator("body").screenshot(path=str(root / "docs/editor.png"))
    page.locator("#ranges summary").click()
    limits = page.locator("[data-limit=fat]")
    for i, val in enumerate(["15", "25"]):
        limits.nth(i).fill(val)
        limits.nth(i).blur()
    assert page.evaluate("conf.profiles[0].ranges.fat") == [15, 25]
    page.locator("[data-add]").click()
    weight.fill("sensor.sam_weight")
    weight.blur()
    assert page.evaluate("conf.profiles[1].weight") == "sensor.sam_weight"
    page.locator('[data-step="-1"]').click()
    assert page.evaluate("conf.profiles[0].weight") == "sensor.sam_weight"
    page.locator("[data-remove]").click()
    assert page.evaluate("conf.profiles.length") == 1
    page.locator("#settings summary").click()
    page.locator("[data-global=language]").select_option("cs")
    page.get_by_text("Přidat profil", exact=False).wait_for()
    assert not errors, errors
    print(
        "PASS bundle, graph, profiles, late history, failure, editor and both languages"
    )
    browser.close()
