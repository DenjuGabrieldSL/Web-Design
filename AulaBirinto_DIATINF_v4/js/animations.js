/* AulaBirinto / DIATINF — animações do site (barra de rolagem, revelar ao rolar, cobrinhas, labirinto 3D, rota do mapa). */
(function () {
    var D = document;
    var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    var $ = function (s, r) {
        return Array.prototype.slice.call((r || D).querySelectorAll(s));
    };
    D.documentElement.classList.add('js');
    var sleep = function (t) {
        return new Promise(function (r) {
            setTimeout(r, t);
        });
    };

    /* barra de progresso de rolagem */
    var sp = D.createElement('div');
    sp.className = 'sp';
    D.body.appendChild(sp);

    function prog() {
        var h = D.documentElement.scrollHeight - innerHeight;
        sp.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
    }
    addEventListener('scroll', prog, { passive: true });
    prog();

    /* revelar ao rolar (escalonado) */
    var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                io.unobserve(e.target);
            }
        });
    }, { threshold: .12 });
    $('.card,.panel,.notice,.section-head,.table-wrap,.page-title,.page-intro,main>.eyebrow,.map-preview .block,.data-table tbody tr').forEach(function (e) {
        var i = [].indexOf.call(e.parentNode.children, e);
        e.classList.add('rv');
        e.style.setProperty('--i', Math.min(i, 8));
        if (e.tagName === 'TR')
            e.style.setProperty('--t', 'translateX(-24px)');
        io.observe(e);
    });

    /* inclinação 3D dos cards ao passar o mouse */
    if (!rm && matchMedia('(hover:hover)').matches)
        $('.card').forEach(function (c) {
            c.addEventListener('pointermove', function (e) {
                var r = c.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width - .5;
                var y = (e.clientY - r.top) / r.height - .5;
                c.style.transform = 'perspective(700px) rotateX(' + (-y * 10) + 'deg) rotateY(' + (x * 12) + 'deg) translateZ(8px)';
            });
            c.addEventListener('pointerleave', function () {
                c.style.transform = '';
            });
        });

    /* ------------------------------------------------------------------
       2D: "cobrinhas" de labirinto no fundo
       - só aparecem na página inicial
       - ficam uns 10 segundos e depois somem
       - desviam de textos, cards e painéis (nunca passam por cima das letras)
       ------------------------------------------------------------------ */
    function iniciarCobrinhas() {
        var DURACAO = 10000; // tempo total na tela (ms)
        var SUMIR = 1000; // no último segundo elas desaparecem suavemente
        var GRADE = 56; // distância entre os "corredores" do labirinto
        var VELOCIDADE = 2; // pixels por quadro
        var MARGEM = 10; // folga ao redor de cada texto
        var TOTAL = 14; // quantas cobrinhas ao mesmo tempo
        var direcoes = [
            [1, 0], [-1, 0], [0, 1], [0, -1]
        ];
        var canvas = D.createElement('canvas');
        var ctx = canvas.getContext('2d');
        var cobras = [];
        var areasProibidas = [];
        var inicio = performance.now();
        var ultimaLeitura = -1000;
        var criadas = 0;
        var largura;
        var altura;
        canvas.className = 'bg-run';
        D.body.prepend(canvas);

        function ajustarTamanho() {
            largura = canvas.width = innerWidth;
            altura = canvas.height = innerHeight;
        }

        // Guarda o retângulo de cada texto e bloco da tela (coordenadas da janela)
        function guardarArea(elemento, folga) {
            var r = elemento.getBoundingClientRect();
            if (r.width === 0 || r.height === 0)
                return;
            areasProibidas.push({
                esq: r.left - folga,
                dir: r.right + folga,
                topo: r.top - folga,
                base: r.bottom + folga
            });
        }

        function lerAreasProibidas() {
            var textos = 'h1, h2, h3, p, a, button, label, small, strong, b, li, th, td, input, .eyebrow';
            var blocos = '.topbar, nav, .hero, .card, .panel, .table-wrap, .map-preview, .vp, footer';
            areasProibidas = [];
            $(textos).forEach(function (el) {
                guardarArea(el, MARGEM);
            });
            $(blocos).forEach(function (el) {
                guardarArea(el, 0);
            });
        }

        // Ponto em cima de um texto (ou fora da tela)?
        function bloqueado(x, y) {
            if (x < 0 || y < 0 || x > largura || y > altura)
                return true;
            return areasProibidas.some(function (a) {
                return x > a.esq && x < a.dir && y > a.topo && y < a.base;
            });
        }

        // O caminho até o próximo cruzamento está livre?
        function caminhoLivre(x, y, dir) {
            for (var passo = 0; passo <= GRADE; passo += 14) {
                if (bloqueado(x + dir[0] * passo, y + dir[1] * passo))
                    return false;
            }
            return true;
        }

        function direcoesLivres(x, y) {
            return direcoes.filter(function (d) {
                return caminhoLivre(x, y, d);
            });
        }

        function criarCobra() {
            for (var tentativa = 0; tentativa < 60; tentativa++) {
                var x = Math.floor(Math.random() * (largura / GRADE)) * GRADE;
                var y = Math.floor(Math.random() * (altura / GRADE)) * GRADE;
                if (bloqueado(x, y))
                    continue;
                var livres = direcoesLivres(x, y);
                if (!livres.length)
                    continue;
                criadas++;
                cobras.push({
                    x: x,
                    y: y,
                    dir: livres[Math.floor(Math.random() * livres.length)],
                    cor: criadas % 5 === 0 ? '217,38,29' : (criadas % 2 ? '0,153,0' : '104,185,44')
                });
                return;
            }
        }

        function mover(c) {
            var antesX = c.x;
            var antesY = c.y;

            // um texto "alcançou" a cobra (por exemplo, depois de rolar a página)
            if (bloqueado(c.x, c.y)) {
                c.morta = true;
                return;
            }
            if (c.x % GRADE === 0 && c.y % GRADE === 0) {
                // está num cruzamento: segue em frente ou vira para um lado livre
                var livres = direcoesLivres(c.x, c.y);
                if (!livres.length) {
                    c.morta = true;
                    return;
                }
                var podeSeguir = livres.some(function (d) {
                    return d[0] === c.dir[0] && d[1] === c.dir[1];
                });
                if (!podeSeguir || Math.random() < 0.4) {
                    c.dir = livres[Math.floor(Math.random() * livres.length)];
                }
            }
            else if (bloqueado(c.x + c.dir[0] * 14, c.y + c.dir[1] * 14)) {
                // apareceu um texto no meio do caminho: volta
                c.dir = [-c.dir[0], -c.dir[1]];
            }
            c.x += c.dir[0] * VELOCIDADE;
            c.y += c.dir[1] * VELOCIDADE;

            // rastro da cobrinha + a "cabeça"
            ctx.strokeStyle = 'rgba(' + c.cor + ',.4)';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(antesX, antesY);
            ctx.lineTo(c.x, c.y);
            ctx.stroke();
            ctx.fillStyle = 'rgb(' + c.cor + ')';
            ctx.beginPath();
            ctx.arc(c.x, c.y, 3.5, 0, 7);
            ctx.fill();
        }

        function quadro(agora) {
            var decorrido = agora - inicio;

            // passou o tempo: remove o canvas e para de animar
            if (decorrido >= DURACAO) {
                canvas.remove();
                return;
            }
            if (decorrido > DURACAO - SUMIR)
                canvas.style.opacity = 0;

            // atualiza a posição dos textos de vez em quando (a página pode rolar)
            if (agora - ultimaLeitura > 200) {
                lerAreasProibidas();
                ultimaLeitura = agora;
            }
            if (!D.hidden) {
                // apaga o rastro aos poucos
                ctx.globalCompositeOperation = 'destination-out';
                ctx.fillStyle = 'rgba(0,0,0,.05)';
                ctx.fillRect(0, 0, largura, altura);
                ctx.globalCompositeOperation = 'source-over';
                cobras.forEach(mover);
                cobras = cobras.filter(function (c) {
                    return !c.morta;
                });
                if (cobras.length < TOTAL && decorrido < DURACAO - SUMIR && Math.random() < 0.1)
                    criarCobra();
            }
            requestAnimationFrame(quadro);
        }
        ajustarTamanho();
        addEventListener('resize', ajustarTamanho);
        lerAreasProibidas();
        for (var i = 0; i < TOTAL; i++)
            criarCobra();
        requestAnimationFrame(quadro);
    }

    // só na página inicial (e só se a pessoa não pediu "reduzir movimento")
    if (!rm && D.body.dataset.page === 'inicio')
        iniciarCobrinhas();

    /* 3D — labirinto isométrico que se constrói, é percorrido pelo pino e se refaz */
    // gera um labirinto aleatório (busca em profundidade)
    function gen(n) {
        var g = [];
        var i;
        var j;
        for (i = 0; i < n; i++)
            g.push(Array(n).fill(1));
        var st = [
            [1, 1]
        ];
        g[1][1] = 0;
        while (st.length) {
            var c = st[st.length - 1];
            var x = c[0];
            var y = c[1];
            var d = [
                [2, 0], [-2, 0], [0, 2], [0, -2]
            ].filter(function (v) {
                var X = x + v[0];
                var Y = y + v[1];
                return X > 0 && Y > 0 && X < n - 1 && Y < n - 1 && g[Y][X] === 1;
            }).sort(function () {
                return Math.random() - .5;
            });
            if (!d.length) {
                st.pop();
                continue;
            }
            g[y + d[0][1] / 2][x + d[0][0] / 2] = 0;
            g[y + d[0][1]][x + d[0][0]] = 0;
            st.push([x + d[0][0], y + d[0][1]]);
        }
        return g;
    }

    // acha o caminho da entrada até a saída (busca em largura)
    function solve(g, n) {
        var key = function (x, y) {
            return x + ',' + y;
        };
        var prev = {};
        var q = [
            [1, 1]
        ];
        prev[key(1, 1)] = null;
        while (q.length) {
            var c = q.shift();
            if (c[0] === n - 2 && c[1] === n - 2)
                break;
            [
                [1, 0], [-1, 0], [0, 1], [0, -1]
            ].forEach(function (v) {
                var X = c[0] + v[0];
                var Y = c[1] + v[1];
                if (!g[Y][X] && !(key(X, Y) in prev)) {
                    prev[key(X, Y)] = c;
                    q.push([X, Y]);
                }
            });
        }
        var p = [];
        var c = [n - 2, n - 2];
        while (c) {
            p.unshift(c);
            c = prev[key(c[0], c[1])];
        }
        return p;
    }

    // monta um labirinto 3D dentro de um elemento da página
    function mk(host, n, cs, cls) {
        var st = D.createElement('div');
        st.className = cls;
        st.setAttribute('aria-hidden', 'true');
        host.appendChild(st);
        var b = D.createElement('div');
        b.className = 'm3-board';
        b.style.width = b.style.height = n * cs + 'px';
        st.appendChild(b);

        async function round() {
            b.className = 'm3-board';
            b.innerHTML = '';
            var g = gen(n);
            var p = solve(g, n);
            var h = cs * .9;
            var x;
            var y;
            for (y = 0; y < n; y++)
                for (x = 0; x < n; x++)
                    if (g[y][x]) {
                        var w = D.createElement('div');
                        w.className = 'w';
                        w.style.cssText = 'left:' + x * cs + 'px;top:' + y * cs + 'px;width:' + cs + 'px;height:' + cs + 'px;--h:' + h + 'px;--d:' + ((x + y) * 45) + 'ms';
                        w.innerHTML = '<i class="t"></i><i class="s"></i><i class="n"></i><i class="e"></i><i class="o"></i>';
                        b.appendChild(w);
                    }
            var go = D.createElement('div');
            go.className = 'go';
            go.style.cssText = 'left:' + ((n - 2) * cs + cs * .15) + 'px;top:' + ((n - 2) * cs + cs * .15) + 'px;width:' + cs * .7 + 'px;height:' + cs * .7 + 'px';
            b.appendChild(go);
            var pin = D.createElement('div');
            pin.className = 'pin';
            pin.style.cssText = 'width:' + cs + 'px;height:' + cs + 'px;transform:translate3d(' + cs + 'px,' + cs + 'px,0)';
            pin.innerHTML = '<u style="left:' + cs * .2 + 'px;top:' + cs * .2 + 'px;width:' + cs * .6 + 'px;height:' + cs * .6 + 'px"></u><b style="left:' + cs * .2 + 'px;top:' + cs * .15 + 'px;width:' + cs * .6 + 'px;height:' + cs * .6 + 'px"></b>';
            b.appendChild(pin);
            if (rm)
                return;
            await sleep(1500 + n * 90);
            await pin.animate(p.map(function (c) {
                return { transform: 'translate3d(' + c[0] * cs + 'px,' + c[1] * cs + 'px,0)' };
            }), {
                duration: p.length * 150, easing: 'linear', fill: 'forwards'
            }).finished;
            await sleep(500);
            b.classList.add('out');
            await sleep(1100);
            round();
        }
        round();
    }
    var hero = $('.hero')[0];
    var main = $('main.container')[0];
    var au = $('.auth-story')[0];
    if (hero)
        mk(hero, 11, 22, 'm3 hero-m3');
    else if (au)
        mk(au, 9, 22, 'm3 hero-m3');
    else if (main) {
        main.style.position = 'relative';
        mk(main, 7, 15, 'm3 page-m3');
    }

    /* 3D — rota animada no mapa esquemático */
    var mp = $('.map-preview')[0];
    if (mp) {
        var bl = $('.block', mp);
        var ns = 'http://www.w3.org/2000/svg';
        var sv = D.createElementNS(ns, 'svg');
        sv.setAttribute('class', 'route');
        mp.appendChild(sv);
        var draw = function () {
            var pt = [0, 1, 2, 5, 4].map(function (i) {
                var e = bl[i];
                return [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2];
            });
            sv.setAttribute('viewBox', '0 0 ' + mp.offsetWidth + ' ' + mp.offsetHeight);
            sv.innerHTML = '<polyline class="rt" points="' + pt.join(' ') + '"/>' + (rm ? '' : '<circle class="rp" r="9"><animateMotion dur="6s" repeatCount="indefinite" path="M' + pt.join('L') + '"/></circle>');
        };
        draw();
        addEventListener('resize', draw);
    }
})();
