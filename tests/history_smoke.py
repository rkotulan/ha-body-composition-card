"""Verify the actual bundle with an artificial local history service."""

import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def exercise(browser, tag, bundle):
    page = browser.new_page(viewport={"width": 360, "height": 840}, timezone_id="UTC")
    page.set_default_timeout(3500)
    page.clock.set_fixed_time("2026-03-19T08:30:00Z")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_script_tag(path=str(bundle))
    page.evaluate(
        """tag => {
          const rows = [0, 8, 24].map((s, i) => {
            const wall = '2026-03-19 08:28:'+String(s).padStart(2,'0');
            return [Date.parse(wall.replace(' ','T')+'Z')/1000, i < 2 ? 72 : 73, wall];
          });
          const flags = new Set();
          window.older = () => {
            for(let s=1; s<=5; ++s) {
              const wall = '2026-03-19 08:26:0'+s;
              rows.push([Date.parse(wall.replace(' ','T')+'Z')/1000, 70, wall]);
            }
          };
          window.mount = (editable) => {
            const card = document.createElement(tag);
            const profile = {name:'Test',weight:'sensor.test_weight',measured_at:'sensor.test_time'};
            card.setConfig({prefix:'sensor.test_',profiles:[profile]});
            const weight = card.w || profile.weight;
            const measured_at = card.d || profile.measured_at;
            document.body.replaceChildren(card);
            card.hass = {
              user:{id:'test'},language:'cs',config:{components:['withings_local_manager']},
              states:{ [weight]:{state:'73',attributes:{unit_of_measurement:'kg'}},
                       [measured_at]:{state:rows[2][2],attributes:{}} },
              callApi:async()=>[],
              callWS:async(msg)=>{
                if(msg.type.endsWith("/profiles")) return [
                  {name:"From manager",weight},{name:"Another person",weight:"sensor.other"}];
                if(msg.entity_id !== weight) throw Error();
                if ('at' in msg) {
                  if(!editable || window.fail) throw Error();
                  msg.exclude ? flags.add(msg.at) : flags.delete(msg.at);
                }
                return {rows,excluded:[...flags],editable,online:true};
              }
            };
          };
          mount(true);
        }""",
        tag,
    )
    page.locator(".flag").first.wait_for()
    assert page.locator(".dot").count() == 3
    assert page.locator(".log").count() == 3
    assert "08:28:08" in page.locator(".log time").nth(1).inner_text()
    page.locator(".flag").first.click()
    page.locator(".log.omitted").wait_for()
    assert page.locator(".dot").count() == 2
    assert "72" in page.locator(".weight").first.inner_text()
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    page.evaluate("mount(false)")
    page.locator(".log.omitted").wait_for()
    assert not page.locator(".flag").count()
    assert page.locator(".dot").count() == 2
    page.evaluate("mount(true)")
    page.locator(".log.omitted .flag").click()
    page.locator(".log.omitted").wait_for(state="detached")
    assert page.locator(".dot").count() == 3
    page.evaluate("window.fail=true")
    page.locator(".flag").first.click()
    page.locator('[role="alert"]').first.wait_for()
    assert page.locator(".dot").count() == 3
    page.evaluate("window.fail=false")
    for _ in range(3):
        page.locator(".log:not(.omitted) .flag").first.click()
    assert page.locator(".log.omitted").count() == 3
    assert not page.locator(".dot").count()
    page.locator(".flag").first.click()
    assert "73" in page.locator(".weight").first.inner_text()
    page.evaluate("older(); mount(true)")
    page.locator("[data-expand]").wait_for()
    assert page.locator(".log").count() == 5
    if tag == "body-composition-card":
        page.evaluate("""() => {
          const c=document.body.firstElementChild;
          c.setConfig({managed:'withings',profiles:[{name:'Manual',weight:'sensor.test_weight'}]});
        }""")
        page.get_by_text("Another person", exact=True).wait_for()
        assert (
            page.evaluate("document.body.firstElementChild.config.profiles.length") == 2
        )
        assert page.evaluate("document.body.firstElementChild.p.name") == "Manual"
        page.evaluate("document.body.firstElementChild.setConfig({managed:'withings'})")
        page.get_by_text("From manager", exact=True).wait_for()
        page.locator(".log").first.wait_for()
        page.evaluate("older(); mount(true)")
        page.locator("[data-expand]").wait_for()
    page.locator("[data-expand]").click()
    assert page.locator(".log").count() == 8
    page.locator(".flag").last.click()
    assert page.locator(".log.omitted").count() == 3
    page.locator("[data-expand]").click()
    assert page.locator(".log").count() == 5
    assert not errors, errors
    page.close()
    print(
        "PASS",
        tag,
        "history, flags, restore, permissions, failed save and mobile width",
    )


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("TEST_BROWSER"))
    root = Path(__file__).resolve().parents[1]
    exercise(
        browser, "body-composition-card", root / "dist/ha-body-composition-card.js"
    )
    if extra := os.getenv("FAMILY_BUNDLE"):
        exercise(browser, "withings-family-card", extra)
    browser.close()
