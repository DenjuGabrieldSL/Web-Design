/* AulaBirinto / DIATINF — lógica das páginas: lista de salas, mapa interativo e avisos ao vivo. */
(function () {
    var D = document;
    var S = window.SALAS;
    var $ = function (s, r) {
        return (r || D).querySelector(s);
    };
    var $$ = function (s, r) {
        return Array.prototype.slice.call((r || D).querySelectorAll(s));
    };
    var qs = new URLSearchParams(location.search);
    var by = function (id) {
        return S.filter(function (s) {
            return s.id === id;
        })[0];
    };

    // Página "Lista de salas": busca, filtro por tipo e tabela
    function salas() {
        var tb = $('#rows');
        var q = $('#q');
        var t = 'Todos';

        function draw() {
            var v = q.value.toLowerCase();
            var l = S.filter(function (s) {
                return (t === 'Todos' || s.tipo === t) && (s.id + s.nome + s.local).toLowerCase().indexOf(v) > -1;
            });
            tb.innerHTML = l.map(function (s) {
                return '<tr class="new"><td><b>' + s.id + '</b></td><td>' + s.nome + '</td><td>' + s.local + '</td><td>' + (s.cap ? s.cap + ' lugares' : '—') + '</td><td>' + s.tipo + '</td><td><span class="status ' + (s.st === 'Ativa' ? 'active' : 'pending') + '">' + s.st + '</span></td><td><a class="btn mini" href="mapa.html?sala=' + s.id + '">Ver no mapa</a></td></tr>';
            }).join('') || '<tr><td colspan="7">Nenhuma sala encontrada.</td></tr>';
            $('#cnt').textContent = l.length + ' registros';
        }
        q.oninput = draw;
        $$('.chip[data-t]').forEach(function (c) {
            c.onclick = function () {
                t = c.dataset.t;
                $$('.chip[data-t]').forEach(function (x) {
                    x.classList.toggle('on', x === c);
                });
                draw();
            };
        });
        draw();
    }

    // Página "Mapa": zoom, arrastar, busca e seleção de salas
    function mapa() {
        var vp = $('#vp');
        var st = $('#stage');
        var W = MAP_W;
        var H = MAP_H;
        var sc = 1;
        var x = 0;
        var y = 0;
        var mn = 1;
        var tm;
        var moved = 0;
        var pd = 0;
        var P = new Map();
        var cur;
        st.style.width = W + 'px';
        st.style.height = H + 'px';
        var vw = function () {
            return vp.clientWidth;
        };
        var vh = function () {
            return vp.clientHeight;
        };

        function apply() {
            x = Math.min(vw() * .85, Math.max(vw() * .15 - W * sc, x));
            y = Math.min(vh() * .85, Math.max(vh() * .15 - H * sc, y));
            st.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')';
            $('#zl').textContent = Math.round(sc / mn * 100) + '%';
        }

        function sm(f) {
            st.classList.add('sm');
            f();
            apply();
            clearTimeout(tm);
            tm = setTimeout(function () {
                st.classList.remove('sm');
            }, 520);
        }

        function fit() {
            mn = Math.min(vw() / W, vh() / H);
            sc = mn;
            x = (vw() - W * sc) / 2;
            y = (vh() - H * sc) / 2;
        }

        function zoomAt(f, cx, cy) {
            var n = Math.min(mn * 8, Math.max(mn * .9, sc * f));
            x = cx - (cx - x) * n / sc;
            y = cy - (cy - y) * n / sc;
            sc = n;
        }

        function go(b, f, lo) {
            var bw = b[2] - b[0];
            var bh = b[3] - b[1];
            var n = Math.min(Math.max(Math.min(vw() / bw, vh() / bh) * f, lo), mn * 8);
            sc = n;
            x = vw() / 2 - (b[0] + b[2]) / 2 * n;
            y = vh() / 2 - (b[1] + b[3]) / 2 * n;
        }

        // cria uma área clicável sobre cada sala da planta
        S.forEach(function (s) {
            var d = D.createElement('button');
            var b = s.box;
            d.className = 'hs';
            d.dataset.id = s.id;
            d.title = s.nome;
            d.setAttribute('aria-label', s.nome);
            d.style.cssText = 'left:' + b[0] / W * 100 + '%;top:' + b[1] / H * 100 + '%;width:' + (b[2] - b[0]) / W * 100 + '%;height:' + (b[3] - b[1]) / H * 100 + '%';
            d.onclick = function () {
                if (moved < 6)
                    pick(s.id, true);
            };
            st.appendChild(d);
        });

        // seleciona a sala, preenche o painel e (se pedido) aproxima o mapa
        function pick(id, z) {
            var s = by(id);
            if (!s)
                return;
            cur = s;
            $$('.hs').forEach(function (h) {
                h.classList.toggle('on', h.dataset.id === id);
            });
            $('#info').innerHTML = '<h3>' + s.nome + '</h3><p><b>' + s.id + '</b> · ' + s.tipo + '</p><p class="muted">' + s.local + (s.cap ? ' · ' + s.cap + ' lugares' : '') + '</p><span class="status ' + (s.st === 'Ativa' ? 'active' : 'pending') + '">' + s.st + '</span><div class="chips" style="margin-top:14px"><a class="btn mini" href="chat.html?sala=' + s.id + '">Informar mudança</a><button class="btn mini secondary" id="cp">Copiar código</button></div>';
            $('#cp').onclick = function () {
                navigator.clipboard && navigator.clipboard.writeText(s.id);
                this.textContent = 'Copiado ✓';
            };
            if (z)
                sm(function () {
                    go(s.box, .6, mn * 1.8);
                });
        }
        fit();
        apply();
        $('#zi').onclick = function () {
            sm(function () {
                zoomAt(1.5, vw() / 2, vh() / 2);
            });
        };
        $('#zo').onclick = function () {
            sm(function () {
                zoomAt(1 / 1.5, vw() / 2, vh() / 2);
            });
        };
        $('#zr').onclick = function () {
            sm(fit);
        };
        $('#zf').onclick = function () {
            D.fullscreenElement ? D.exitFullscreen() : vp.requestFullscreen && vp.requestFullscreen();
        };
        D.addEventListener('fullscreenchange', function () {
            setTimeout(function () {
                fit();
                apply();
            }, 120);
        });
        addEventListener('resize', function () {
            fit();
            apply();
        });
        $$('[data-r]').forEach(function (b) {
            b.onclick = function () {
                var r = b.dataset.r.split(',').map(Number);
                sm(function () {
                    go(r, .95, mn);
                });
            };
        });

        // zoom com a roda do mouse
        vp.addEventListener('wheel', function (e) {
            e.preventDefault();
            var r = vp.getBoundingClientRect();
            st.classList.remove('sm');
            zoomAt(Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top);
            apply();
        }, { passive: false });

        function pts() {
            return Array.from(P.values());
        }

        // arrastar com mouse/dedo e pinça com dois dedos
        vp.addEventListener('pointerdown', function (e) {
            if (e.target.closest('.zbar'))
                return;
            st.classList.remove('sm');
            P.set(e.pointerId, [e.clientX, e.clientY]);
            moved = 0;
            if (P.size === 2) {
                var p = pts();
                pd = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
            }
        });
        addEventListener('pointermove', function (e) {
            if (!P.has(e.pointerId))
                return;
            var o = P.get(e.pointerId);
            var n = [e.clientX, e.clientY];
            P.set(e.pointerId, n);
            if (P.size === 1) {
                x += n[0] - o[0];
                y += n[1] - o[1];
                moved += Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]);
            }
            else if (P.size === 2) {
                var p = pts();
                var d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
                var r = vp.getBoundingClientRect();
                zoomAt(d / pd, (p[0][0] + p[1][0]) / 2 - r.left, (p[0][1] + p[1][1]) / 2 - r.top);
                pd = d;
                moved = 9;
            }
            apply();
        });
        var up = function (e) {
            P.delete(e.pointerId);
        };
        addEventListener('pointerup', up);
        addEventListener('pointercancel', up);
        vp.addEventListener('dblclick', function (e) {
            var r = vp.getBoundingClientRect();
            sm(function () {
                zoomAt(2, e.clientX - r.left, e.clientY - r.top);
            });
        });
        vp.addEventListener('keydown', function (e) {
            var k = e.key;
            var m = {
                ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60]
            };
            if (m[k]) {
                x += m[k][0];
                y += m[k][1];
                apply();
                e.preventDefault();
            }
            else if (k === '+' || k === '=')
                $('#zi').click();
            else if (k === '-')
                $('#zo').click();
            else if (k === '0')
                $('#zr').click();
        });
        var q = $('#q');
        var res = $('#res');
        q.oninput = function () {
            var v = q.value.toLowerCase();
            res.innerHTML = '';
            if (v)
                S.filter(function (s) {
                    return (s.nome + s.id).toLowerCase().indexOf(v) > -1;
                }).slice(0, 6).forEach(function (s) {
                    var b = D.createElement('button');
                    b.className = 'chip';
                    b.textContent = s.nome;
                    b.onclick = function () {
                        pick(s.id, true);
                    };
                    res.appendChild(b);
                });
        };
        q.onkeydown = function (e) {
            if (e.key === 'Enter') {
                var v = q.value.toLowerCase();
                var f = S.filter(function (s) {
                    return (s.nome + s.id).toLowerCase().indexOf(v) > -1;
                })[0];
                f && pick(f.id, true);
            }
        };
        var de = qs.get('de');
        if (de)
            $$('.hs').forEach(function (h) {
                if (h.dataset.id === de)
                    h.classList.add('from');
            });
        if (qs.get('sala'))
            setTimeout(function () {
                pick(qs.get('sala'), true);
            }, 300);
    }

    // Página "Ao vivo": avisos de mudança de sala (simulados)
    function aovivo() {
        var F = $('#feed');
        var T = [
            ['TADS-1A', 'Web Design'], ['TADS-1B', 'Programação'], ['INFO-2A', 'Redes'], ['TADS-2A', 'Banco de Dados'], ['INFO-1A', 'Matemática']
        ];
        var ids = S.filter(function (s) {
            return s.tipo === 'Laboratório';
        }).map(function (s) {
            return s.id;
        });
        var n = 0;
        var paused = false;
        var r = function (m) {
            return Math.floor(Math.random() * m);
        };

        function add(ago) {
            var t = T[r(T.length)];
            var a = ids[r(ids.length)];
            var b;
            do {
                b = ids[r(ids.length)];
            } while (b === a);
            var el = D.createElement('article');
            el.className = 'live-item';
            el.dataset.t = Date.now() - ago * 60000;
            el.innerHTML = '<div><b>' + t[1] + '</b> · ' + t[0] + '<br><span class="muted">' + a + ' → <b>' + b + '</b></span></div><div class="lv"><span class="ago"></span><button class="vote" data-v="u">👍 <i>' + r(9) + '</i></button><button class="vote" data-v="d">👎 <i>' + r(3) + '</i></button><a class="btn mini" href="mapa.html?sala=' + b + '&de=' + a + '">Ver no mapa</a></div>';
            F.insertBefore(el, F.firstChild);
            while (F.children.length > 10)
                F.removeChild(F.lastChild);
            $('#n').textContent = ++n + ' avisos nesta sessão';
            tick();
        }

        function tick() {
            $$('.live-item', F).forEach(function (e) {
                var m = Math.floor((Date.now() - e.dataset.t) / 60000);
                $('.ago', e).textContent = m < 1 ? 'agora' : 'há ' + m + ' min';
            });
        }
        F.addEventListener('click', function (e) {
            var b = e.target.closest('.vote');
            if (!b)
                return;
            $('i', b).textContent = +$('i', b).textContent + 1;
            $$('.vote', b.parentNode).forEach(function (x) {
                x.disabled = true;
            });
        });
        [34, 12, 5].forEach(add);
        add(0);
        setInterval(function () {
            if (!paused)
                add(0);
        }, 7000);
        setInterval(tick, 15000);
        $('#pz').onclick = function () {
            paused = !paused;
            this.textContent = paused ? '▶ Retomar' : '⏸ Pausar';
            $('#dot').textContent = paused ? 'Pausado' : 'Ao vivo';
            $('#dot').className = 'status ' + (paused ? 'pending' : 'active');
        };
    }
    ({
        salas: salas, mapa: mapa, aovivo: aovivo
    })[D.body.dataset.page || ''] && ({
        salas: salas, mapa: mapa, aovivo: aovivo
    })[D.body.dataset.page]();
})();
