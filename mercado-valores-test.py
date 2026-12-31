"""Integração do Mercado com o motor montado, IndexedDB e toque no Chromium."""
from pathlib import Path
import importlib.util
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("jogo", raiz / "cacadas-ui-test.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
with sync_playwright() as pl:
    j = m.Jogo(pl, 393, 851)
    j.estado(m.FORTE.replace("delete w.layout", "w.levels[MERCADO]=4;delete w.layout")
             .replace("w.r=[90000,90000,30000,9000]", "w.r=[300,0,0,0];w.army=zero()"))
    j.ev("()=>{closeAll();trocaEscolha={de:0,para:1,n:0};buildingUI(MERCADO)}")
    j.p.locator("#trocaN").evaluate("e=>{e.value='300';e.dispatchEvent(new Event('input'))}")
    j.dorme(450)
    assert "207" in j.p.locator("#trocaResumo").inner_text()
    assert "31%" in j.p.locator(".troca").inner_text()
    assert j.ev("taxaMercadoTexto(.195)") == "19,5"
    assert j.ev("document.querySelector('aside').scrollWidth<=document.querySelector('aside').clientWidth+1")
    j.p.locator("#trocaEnviar").evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    j.dorme(300)
    j.p.screenshot(path=str(raiz/"docs/evidencias/economia/A22.05-mercado.jpg"),quality=88)
    j.p.locator("#trocaEnviar").tap()
    assert j.ate("s.r[0]===0 && s.r[1]===207"), j.ev("s.r")
    j.abrir()
    assert j.ev("s.r") == [0,207,0,0]
    j.fim()
    print("Mercado · prévia, toque e recarga · 300 por 207 OK")
