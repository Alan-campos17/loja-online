$(document).ready(function(){

    $('#menu').click(function(){
        $(this).toggleClass('fa-times');
        $('.navbar').toggleClass('nav-toggle');
    });

    $(window).on('scroll load',function(){

        $('#menu').removeClass('fa-times');
        $('.navbar').removeClass('nav-toggle');

        if($(window).scrollTop() > 68){
            $('header .header-2').addClass('header-active');
        }else{
            $('header .header-2').removeClass('header-active');
        }

        $('section').each(function(){

            let height = $(this).height();
            let offset = $(this).offset().top - 200;
            let top = $(window).scrollTop();
            let id = $(this).attr('id');

            if(top >= offset && top < offset + height){
                $('.navbar ul li a').removeClass('active');
                $('.navbar').find(`[href="#${id}"]`).addClass('active');
            }

        });

    });

    $('.home-slider').owlCarousel({
        items:1,
        nav:true,
        dots:false,
        autoplay:true,
        autoplayTimeout:8000,
        loop:true
    });

    $('.small-image img').click(function(){

        $(this).addClass('image-active').siblings().removeClass('image-active');
        let image = $(this).attr('src');
        $('.big-image img').attr('src', image);

    });

    $('.gallery .btn').click(function(){

        let filter = $(this).attr('data-filter');
        if(filter == 'all'){
            $('.gallery .box').show(400);
        }else{
            $('.gallery .box').not('.'+filter).hide(200);
            $('.gallery .box').filter('.'+filter).show(400);
        }

        $(this).addClass('button-active').siblings().removeClass('button-active');

    });

    /* ---------- carrinho de compras ---------- */

    const CART_KEY = 'loja-online-cart';
    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
        cart = [];
    }

    function saveCart(){
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (e) {}
    }

    function money(value){
        return value.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
    }

    function renderCart(){
        const $items = $('#cart-items').empty();
        let total = 0;
        let count = 0;

        if(cart.length === 0){
            $items.append('<p class="cart-empty">seu carrinho está vazio</p>');
        }

        cart.forEach(function(item){
            total += item.price * item.qty;
            count += item.qty;

            const $row = $('<div class="cart-item"></div>').attr('data-id', item.id);
            const $img = $('<img alt="">').attr('src', item.img).on('error', function(){ $(this).css('visibility','hidden'); });
            const $info = $('<div class="cart-info"></div>')
                .append($('<h4></h4>').text(item.name))
                .append($('<span></span>').text(money(item.price)));
            const $qty = $('<div class="cart-qty"></div>')
                .append('<button type="button" class="cart-minus" aria-label="Diminuir">-</button>')
                .append($('<b></b>').text(item.qty))
                .append('<button type="button" class="cart-plus" aria-label="Aumentar">+</button>');
            const $remove = $('<button type="button" class="cart-remove fas fa-trash" aria-label="Remover"></button>');

            $row.append($img, $info, $qty, $remove);
            $items.append($row);
        });

        $('#cart-total').text(money(total));
        $('#cart-count').text(count).toggleClass('has-items', count > 0);
        saveCart();
    }

    function openCart(){
        $('#fav-drawer').removeClass('open').attr('aria-hidden', 'true');
        $('#cart-drawer').addClass('open').attr('aria-hidden', 'false');
        $('#cart-overlay').addClass('open');
    }

    function closeCart(){
        $('#cart-drawer').removeClass('open').attr('aria-hidden', 'true');
        $('#cart-overlay').removeClass('open');
        $('#fav-drawer').removeClass('open').attr('aria-hidden', 'true');
    }

    function toast(message){
        const $t = $('#cart-toast').text(message).addClass('show');
        clearTimeout($t.data('timer'));
        $t.data('timer', setTimeout(function(){ $t.removeClass('show'); }, 1800));
    }

    function addToCart(product){
        const found = cart.find(function(i){ return i.id === product.id; });
        if(found){
            found.qty += 1;
        }else{
            cart.push({ id:product.id, name:product.name, price:product.price, img:product.img, qty:1 });
        }
        renderCart();
        toast(product.name + ' adicionado ao carrinho');
    }

    $(document).on('click', '.add-to-cart', function(e){
        e.preventDefault();
        const $box = $(this).closest('[data-id]');
        addToCart({
            id: String($box.attr('data-id')),
            name: $box.attr('data-name'),
            price: Number($box.attr('data-price')),
            img: $box.attr('data-img')
        });
    });

    $(document).on('click', '.cart-plus, .cart-minus, .cart-remove', function(){
        const id = $(this).closest('.cart-item').attr('data-id');
        const item = cart.find(function(i){ return i.id === id; });
        if(!item) return;

        if($(this).hasClass('cart-plus')){
            item.qty += 1;
        }else if($(this).hasClass('cart-minus')){
            item.qty -= 1;
        }else{
            item.qty = 0;
        }

        cart = cart.filter(function(i){ return i.qty > 0; });
        renderCart();
    });

    $('#cart-btn').click(function(e){ e.preventDefault(); openCart(); });
    $('#cart-close, #cart-overlay').click(closeCart);
    $(document).on('keydown', function(e){ if(e.key === 'Escape') closeCart(); });
    $('#cart-clear').click(function(){ cart = []; renderCart(); });

    renderCart();

    /* ---------- busca de produtos ---------- */

    const CATEGORY_WORDS = {
        phone: 'celular celulares smartphone',
        laptop: 'notebook notebooks laptop',
        headphone: 'fone fones headphone',
        shoes: 'calcado calcados tenis sapato'
    };

    function normalize(text){
        return String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    }

    function searchProducts(){
        const term = normalize($('#search').val());
        const words = term === '' ? [] : term.split(/\s+/);
        let found = 0;

        $('.arrival .box, .gallery .image-container .box').each(function(){
            const $box = $(this);
            let text = normalize($box.find('h3').first().text());

            Object.keys(CATEGORY_WORDS).forEach(function(category){
                if($box.hasClass(category)) text += ' ' + CATEGORY_WORDS[category];
            });

            const match = words.every(function(word){ return text.indexOf(word) !== -1; });
            $box.toggleClass('search-hidden', !match);
            if(match) found++;
        });

        if(term !== '' && found === 0){
            toast('nenhum produto encontrado');
        }

        return { term: term, found: found };
    }

    $('#search').on('input search', searchProducts);

    $('.form-container form').on('submit', function(e){
        e.preventDefault();
        const result = searchProducts();

        if(result.found > 0 && result.term !== ''){
            const $first = $('.arrival .box, .gallery .image-container .box')
                .not('.search-hidden').filter(':visible').first();
            if($first.length){
                $('html, body').animate({ scrollTop: $first.offset().top - 150 }, 400);
            }
        }
    });

    $('.form-container label').click(function(){
        $('.form-container form').trigger('submit');
    });

    /* ---------- favoritos ---------- */

    const FAV_KEY = 'loja-online-favs';
    let favs = [];

    try {
        favs = JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch (e) {
        favs = [];
    }

    function isFav(id){
        return favs.some(function(f){ return f.id === id; });
    }

    function renderFavs(){
        const $items = $('#fav-items').empty();

        if(favs.length === 0){
            $items.append('<p class="cart-empty">você ainda não tem favoritos</p>');
        }

        favs.forEach(function(item){
            const $row = $('<div class="cart-item"></div>').attr('data-id', item.id);
            const $img = $('<img alt="">').attr('src', item.img).on('error', function(){ $(this).css('visibility','hidden'); });
            const $info = $('<div class="cart-info"></div>')
                .append($('<h4></h4>').text(item.name))
                .append($('<span></span>').text(money(item.price)));
            const $buy = $('<button type="button" class="fav-buy" aria-label="Adicionar ao carrinho">comprar</button>');
            const $remove = $('<button type="button" class="fav-remove fas fa-trash" aria-label="Remover dos favoritos"></button>');

            $row.append($img, $info, $buy, $remove);
            $items.append($row);
        });

        $('#fav-count').text(favs.length).toggleClass('has-items', favs.length > 0);

        $('.arrival .box[data-id]').each(function(){
            $(this).find('.overlay .fa-heart').toggleClass('is-fav', isFav(String($(this).attr('data-id'))));
        });

        try {
            localStorage.setItem(FAV_KEY, JSON.stringify(favs));
        } catch (e) {}
    }

    function openFavs(){
        closeCart();
        $('#fav-drawer').addClass('open').attr('aria-hidden', 'false');
        $('#cart-overlay').addClass('open');
    }

    $(document).on('click', '.arrival .box .overlay .fa-heart', function(e){
        e.preventDefault();
        const $box = $(this).closest('.box');
        const id = String($box.attr('data-id'));
        const name = $box.attr('data-name');

        if(isFav(id)){
            favs = favs.filter(function(f){ return f.id !== id; });
            toast(name + ' removido dos favoritos');
        }else{
            favs.push({ id:id, name:name, price:Number($box.attr('data-price')), img:$box.attr('data-img') });
            toast(name + ' adicionado aos favoritos');
        }
        renderFavs();
    });

    $(document).on('click', '.fav-remove', function(){
        const id = $(this).closest('.cart-item').attr('data-id');
        favs = favs.filter(function(f){ return f.id !== id; });
        renderFavs();
    });

    $(document).on('click', '.fav-buy', function(){
        const id = $(this).closest('.cart-item').attr('data-id');
        const item = favs.find(function(f){ return f.id === id; });
        if(item) addToCart(item);
    });

    $('#fav-btn').click(function(e){ e.preventDefault(); openFavs(); });
    $('#fav-close').click(closeCart);

    renderFavs();

    /* ---------- utilidades de armazenamento ---------- */

    function load(key, fallback){
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value === null ? fallback : value;
        } catch (e) {
            return fallback;
        }
    }

    function save(key, value){
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {}
    }

    function starsHtml(value){
        let html = '';
        for(let i = 1; i <= 5; i++){
            html += value >= i ? '<i class="fas fa-star"></i>'
                : value >= i - 0.5 ? '<i class="fas fa-star-half-alt"></i>'
                : '<i class="far fa-star"></i>';
        }
        return html;
    }

    /* estrelas clicaveis (formularios de nota) */

    $('.star-input').each(function(){
        for(let i = 1; i <= 5; i++){
            $(this).append('<i class="far fa-star" data-v="' + i + '"></i>');
        }
    });

    function setStars($wrap, value){
        $wrap.attr('data-value', value);
        $wrap.find('i').each(function(){
            const on = Number($(this).attr('data-v')) <= value;
            $(this).toggleClass('fas', on).toggleClass('far', !on);
        });
    }

    $(document).on('click', '.star-input i', function(){
        setStars($(this).closest('.star-input'), Number($(this).attr('data-v')));
    });

    /* ---------- login e cadastro (demonstracao, tudo no navegador) ---------- */

    const USERS_KEY = 'loja-online-users';
    const SESSION_KEY = 'loja-online-session';
    const LAST_KEY = 'loja-online-last-provider';
    const PROVIDER_NAMES = { apple:'Apple', google:'Google', facebook:'Facebook', email:'e-mail' };

    let users = load(USERS_KEY, []);
    let session = load(SESSION_KEY, null);

    async function hashPassword(password){
        const text = 'loja-online:' + password;
        if(window.crypto && window.crypto.subtle && window.TextEncoder){
            const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
            return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('');
        }
        let h = 0;
        for(let i = 0; i < text.length; i++){ h = (h * 31 + text.charCodeAt(i)) | 0; }
        return 'x' + h;
    }

    function updateUserUI(){
        $('#user-btn').toggleClass('logged', !!session)
            .attr('title', session ? 'Olá, ' + session.name : 'Entrar');
        $('#fb-name').val(session ? session.name : $('#fb-name').val());
        updateReviewForm();
    }

    function authMessage(text){
        $('#auth-msg').text(text || '');
    }

    function showAuth(view){
        $('.auth-view').hide();
        const $view = $('.auth-view[data-view="' + view + '"]').show();
        $view.find('.auth-last').remove();
        const last = load(LAST_KEY, '');
        if(last){
            $view.find('.auth-social[data-provider="' + last + '"]').append('<span class="auth-last">último usado</span>');
            if(last === 'email'){
                $view.find('.auth-email-btn').append('<span class="auth-last">último usado</span>');
            }
        }
        if(view === 'account' && session){
            $('#auth-name').text(session.name);
            $('#auth-sub').text(session.email || ('Conta ' + PROVIDER_NAMES[session.provider]));
        }
        $('#auth-modal').addClass('open').attr('aria-hidden', 'false');
    }

    function openAuth(view){
        authMessage('');
        showAuth(view || (session ? 'account' : 'login'));
    }

    function closeAuth(){
        $('#auth-modal').removeClass('open').attr('aria-hidden', 'true');
        authMessage('');
    }

    function loginAs(user){
        session = { id:user.id, name:user.name, provider:user.provider, email:user.email || '' };
        save(SESSION_KEY, session);
        save(LAST_KEY, user.provider);
        closeAuth();
        updateUserUI();
        toast('Olá, ' + user.name + '!');
    }

    $('#user-btn').click(function(e){ e.preventDefault(); openAuth(); });
    $('#auth-close').click(closeAuth);
    $('#auth-modal').click(function(e){ if(e.target === this) closeAuth(); });

    $(document).on('click', '[data-go]', function(){
        authMessage('');
        showAuth($(this).attr('data-go'));
    });

    $(document).on('click', '.auth-social', function(){
        const provider = $(this).attr('data-provider');
        const mode = $(this).closest('.auth-view').attr('data-view');
        const id = 'social:' + provider;
        const found = users.find(function(u){ return u.id === id; });

        if(mode === 'login' && !found){
            showAuth('register');
            authMessage('Você ainda não tem conta com ' + PROVIDER_NAMES[provider] + '. Crie uma abaixo.');
            return;
        }

        if(found){
            loginAs(found);
            return;
        }

        const user = { id:id, name:'Cliente ' + PROVIDER_NAMES[provider], provider:provider };
        users.push(user);
        save(USERS_KEY, users);
        loginAs(user);
    });

    $('#auth-login-form').on('submit', async function(e){
        e.preventDefault();
        const email = $('#al-email').val().trim().toLowerCase();
        const found = users.find(function(u){ return u.provider === 'email' && u.email === email; });

        if(!found){
            showAuth('email-register');
            $('#ar-email').val(email);
            authMessage('Não encontramos uma conta com esse e-mail. Crie a sua abaixo.');
            return;
        }

        if(found.hash !== await hashPassword($('#al-pass').val())){
            authMessage('Senha incorreta.');
            return;
        }

        $('#al-pass').val('');
        loginAs(found);
    });

    $('#auth-register-form').on('submit', async function(e){
        e.preventDefault();
        const email = $('#ar-email').val().trim().toLowerCase();
        const password = $('#ar-pass').val();

        if(password.length < 6){
            authMessage('A senha precisa ter pelo menos 6 caracteres.');
            return;
        }

        if(users.some(function(u){ return u.provider === 'email' && u.email === email; })){
            showAuth('email-login');
            $('#al-email').val(email);
            authMessage('Esse e-mail já tem conta. Entre com a sua senha.');
            return;
        }

        const user = {
            id: 'email:' + email,
            name: $('#ar-name').val().trim(),
            email: email,
            provider: 'email',
            hash: await hashPassword(password)
        };
        users.push(user);
        save(USERS_KEY, users);
        $('#ar-pass').val('');
        loginAs(user);
    });

    $('#auth-logout').click(function(){
        session = null;
        save(SESSION_KEY, null);
        closeAuth();
        updateUserUI();
        toast('Você saiu da conta');
    });

    /* ---------- avaliacoes dos produtos ---------- */

    const REVIEWS_KEY = 'loja-online-reviews';
    let reviews = load(REVIEWS_KEY, {});

    function averageOf(id){
        const list = reviews[id] || [];
        if(!list.length) return 0;
        return list.reduce(function(sum, r){ return sum + r.rating; }, 0) / list.length;
    }

    function refreshCardStars(){
        $('.arrival .box[data-id]').each(function(){
            const id = String($(this).attr('data-id'));
            if((reviews[id] || []).length){
                $(this).find('.stars').html(starsHtml(averageOf(id)));
            }
        });
    }

    /* ---------- pagina do produto ---------- */

    // Edite os textos abaixo com as informacoes reais de cada produto.
    const PRODUCT_DESC = {
        'arr-img1': 'Smart TV para assistir filmes, séries e vídeos com imagem de qualidade. Fale com a loja para saber modelo, tamanho e garantia.',
        'arr-img2': 'Video game para diversão em casa, sozinho ou com a família. Fale com a loja para saber modelo, jogos incluídos e garantia.',
        'arr-img3': 'Calçado confortável para o dia a dia, com visual moderno. Fale com a loja para saber numeração e cores disponíveis.',
        'arr-img4': 'Celular para o dia a dia, com tela grande e câmera de qualidade. Fale com a loja para saber modelo, memória e garantia.',
        'arr-img5': 'Camisa leve e confortável para o dia a dia. Fale com a loja para saber tamanhos e cores disponíveis.',
        'arr-img6': 'Assistente virtual com Alexa para música, alarmes e controle da casa por voz. Fale com a loja para saber modelo e voltagem.',
        'watch': 'Relógio de pulso com acabamento elegante para usar no dia a dia ou em ocasiões especiais. Fale com a loja para saber modelo e garantia.'
    };

    const WATCH_IMAGES = ['images/watch1.jpg', 'images/watch2.jpg', 'images/watch3.jpg', 'images/watch4.jpg'];

    let currentProduct = null;
    let ppQty = 1;
    let openedByClick = false;

    function getProduct(id){
        if(id === 'watch'){
            return { id:'watch', name:'relógios', price:1000, old:0, images:WATCH_IMAGES, desc:PRODUCT_DESC.watch };
        }
        const $box = $('.arrival .box[data-id]').filter(function(){ return String($(this).attr('data-id')) === id; }).first();
        if(!$box.length) return null;
        const oldMatch = $box.find('.price span').text().match(/\d+/);
        return {
            id: id,
            name: $box.attr('data-name'),
            price: Number($box.attr('data-price')),
            old: oldMatch ? Number(oldMatch[0]) : 0,
            images: [$box.attr('data-img')],
            desc: PRODUCT_DESC[id] || ''
        };
    }

    function updateReviewForm(){
        const logged = !!session;
        $('#pp-review-form').toggle(logged);
        $('#pp-review-login').css('display', logged ? 'none' : 'flex');
    }

    function renderReviews(){
        if(!currentProduct) return;
        const list = reviews[currentProduct.id] || [];
        const avg = averageOf(currentProduct.id);
        const $summary = $('#pp-summary').empty();
        const $list = $('#pp-reviews').empty();

        if(!list.length){
            $summary.text('Este produto ainda não tem avaliações. Seja o primeiro!');
            $('#pp-rating').text('Sem avaliações ainda');
        }else{
            const label = avg.toFixed(1).replace('.', ',') + ' (' + list.length + (list.length === 1 ? ' avaliação)' : ' avaliações)');
            $summary.html(starsHtml(avg)).append($('<b></b>').text(' ' + label));
            $('#pp-rating').html(starsHtml(avg)).append($('<span></span>').text(' ' + label));
        }

        list.slice().reverse().forEach(function(r){
            const $item = $('<div class="pp-review"></div>');
            $item.append($('<div></div>').html(starsHtml(r.rating)).append($('<small></small>').text(r.name + ' · ' + r.date)));
            if(r.text) $item.append($('<p></p>').text(r.text));
            $list.append($item);
        });
    }

    function renderFavButton(){
        if(!currentProduct) return;
        const on = isFav(currentProduct.id);
        $('#pp-fav').toggleClass('is-fav', on).find('span').text(on ? 'remover dos favoritos' : 'favoritar');
    }

    function setPpQty(n){
        ppQty = Math.max(1, Math.min(99, n));
        $('#pp-qty').text(ppQty);
    }

    function openProductPage(id){
        const p = getProduct(id);
        if(!p) return;
        currentProduct = p;

        $('#pp-title').text(p.name);
        $('#pp-price').text(money(p.price));
        $('#pp-old').text(p.old > p.price ? money(p.old) : '');
        $('#pp-off').text(p.old > p.price ? Math.round((1 - p.price / p.old) * 100) + '% OFF' : '');
        $('#pp-desc').text(p.desc);

        const $thumbs = $('#pp-thumbs').empty();
        p.images.forEach(function(src, i){
            if(p.images.length < 2) return;
            $('<img alt="">').attr('src', src).toggleClass('active', i === 0).appendTo($thumbs);
        });
        $('#pp-img').attr('src', p.images[0]).attr('alt', p.name);

        setPpQty(1);
        setStars($('#pp-stars'), 0);
        $('#pp-review-text').val('');
        renderReviews();
        renderFavButton();
        updateReviewForm();

        $('#product-page').addClass('open').attr('aria-hidden', 'false').scrollTop(0);
        $('body').css('overflow', 'hidden');
    }

    function hideProductPage(){
        $('#product-page').removeClass('open').attr('aria-hidden', 'true');
        $('body').css('overflow', '');
        currentProduct = null;
    }

    function routeFromHash(){
        const m = /^#produto-([a-z0-9_-]+)$/i.exec(location.hash);
        if(m && getProduct(m[1])){
            openProductPage(m[1]);
        }else{
            hideProductPage();
        }
    }

    function goToProduct(id){
        openedByClick = true;
        location.hash = 'produto-' + id;
    }

    $(window).on('hashchange', routeFromHash);

    $(document).on('click', '.arrival .box[data-id]', function(e){
        if($(e.target).closest('.overlay a').length) return;
        goToProduct(String($(this).attr('data-id')));
    });

    $(document).on('click', '.arrival .box .overlay .fa-search', function(e){
        e.preventDefault();
        goToProduct(String($(this).closest('.box').attr('data-id')));
    });

    $('.feature .big-image img').css('cursor', 'pointer').click(function(){ goToProduct('watch'); });

    $('#pp-back').click(function(){
        if(openedByClick){
            openedByClick = false;
            history.back();
        }else{
            history.replaceState(null, '', location.pathname + location.search);
            hideProductPage();
        }
    });

    $('#pp-cart').click(function(){ openCart(); });

    $(document).on('click', '#pp-thumbs img', function(){
        $('#pp-thumbs img').removeClass('active');
        $(this).addClass('active');
        $('#pp-img').attr('src', $(this).attr('src'));
    });

    $('#pp-minus').click(function(){ setPpQty(ppQty - 1); });
    $('#pp-plus').click(function(){ setPpQty(ppQty + 1); });

    function addCurrentToCart(){
        const p = currentProduct;
        addToCart({ id:p.id, name:p.name, price:p.price, img:p.images[0] });
        if(ppQty > 1){
            const item = cart.find(function(i){ return i.id === p.id; });
            if(item){ item.qty += ppQty - 1; renderCart(); }
        }
    }

    $('#pp-add').click(function(){ if(currentProduct) addCurrentToCart(); });
    $('#pp-buy-now').click(function(){ if(currentProduct){ addCurrentToCart(); openCart(); } });

    $('#pp-fav').click(function(){
        const p = currentProduct;
        if(!p) return;
        if(isFav(p.id)){
            favs = favs.filter(function(f){ return f.id !== p.id; });
            toast(p.name + ' removido dos favoritos');
        }else{
            favs.push({ id:p.id, name:p.name, price:p.price, img:p.images[0] });
            toast(p.name + ' adicionado aos favoritos');
        }
        renderFavs();
        renderFavButton();
    });

    $('#pp-review-login-btn').click(function(){ openAuth('login'); });

    $('#pp-review-form').on('submit', function(e){
        e.preventDefault();
        if(!session || !currentProduct) return;

        const rating = Number($('#pp-stars').attr('data-value'));
        if(rating < 1){
            toast('escolha uma nota de 1 a 5 estrelas');
            return;
        }

        const id = currentProduct.id;
        const list = (reviews[id] || []).filter(function(r){ return r.uid !== session.id; });
        list.push({
            uid: session.id,
            name: session.name,
            rating: rating,
            text: $('#pp-review-text').val().trim(),
            date: new Date().toLocaleDateString('pt-BR')
        });
        reviews[id] = list;
        save(REVIEWS_KEY, reviews);

        setStars($('#pp-stars'), 0);
        $('#pp-review-text').val('');
        renderReviews();
        refreshCardStars();
        toast('obrigado pela sua avaliação!');
    });

    /* ---------- feedback da loja ---------- */

    const FEEDBACK_KEY = 'loja-online-feedback';
    const STORE_EMAIL = 'alancmacena@gmail.com';
    let feedbacks = load(FEEDBACK_KEY, []);

    function renderFeedback(){
        const $list = $('#fb-list').empty();
        if(!feedbacks.length){
            $list.append('<p class="fb-empty">Ainda não há feedbacks por aqui. Deixe o primeiro!</p>');
            return;
        }
        feedbacks.slice(-6).reverse().forEach(function(f){
            const $item = $('<div class="fb-item"></div>');
            $item.append($('<div></div>').html(starsHtml(f.rating)).append($('<b></b>').text(' ' + f.name)));
            $item.append($('<p></p>').text(f.text));
            $list.append($item);
        });
    }

    function feedbackMailLink(){
        const rating = Number($('#fb-stars').attr('data-value'));
        const body = 'Nota: ' + (rating || '-') + '/5\nNome: ' + $('#fb-name').val() + '\n\n' + $('#fb-text').val();
        return 'mailto:' + STORE_EMAIL + '?subject=' + encodeURIComponent('Feedback da loja') + '&body=' + encodeURIComponent(body);
    }

    $('#fb-mail').on('click', function(){
        $(this).attr('href', feedbackMailLink());
    });

    $('#fb-form').on('submit', function(e){
        e.preventDefault();
        const rating = Number($('#fb-stars').attr('data-value'));
        if(rating < 1){
            toast('escolha uma nota de 1 a 5 estrelas');
            return;
        }
        feedbacks.push({
            name: $('#fb-name').val().trim(),
            rating: rating,
            text: $('#fb-text').val().trim(),
            date: new Date().toLocaleDateString('pt-BR')
        });
        save(FEEDBACK_KEY, feedbacks);
        setStars($('#fb-stars'), 0);
        $('#fb-text').val('');
        renderFeedback();
        toast('obrigado pelo seu feedback!');
    });

    updateUserUI();
    refreshCardStars();
    renderFeedback();
    routeFromHash();

});
