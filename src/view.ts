import jQuery from 'jquery';

interface TitleDataAttributes {
	headingID?: string;
}

type DesignData = Record< string, string | Record< string, string > >;

jQuery( function ( $: JQueryStatic ) {
	/*
	 * 本文が後から差し込まれるページ（Query Blocks の Pickup Posts が REST から取った本文を
	 * 差し込む個別ページ）では、読み込み時に Markdown ブロックがまだ無い。
	 * 差し込みは、やり直されることもある。差し込みのたびに（itmar:content-injected）、何度呼んでも
	 * 安全な形で初期化する。イベントは document や window に名前空間つきで結びつけ直し、
	 * ブロックごとの処理は、一度済んだブロックでは行わない。
	 */
	const start = () => {
	if ( ! $( '.wp-block-itmar-markdown-block' ).length ) {
		return;
	}
	let headerHeight = 0;

	// サイドバー目次を、指定されたセレクタの要素へ移す。
	// 目次のCSSはブロックの中でしか効かないので、同じクラスを持つ入れ物ごと移す
	$(
		'.wp-block-itmar-markdown-block .side_md_content[data-toc-target]'
	).each( function ( this: HTMLElement ) {
		const selector = this.getAttribute( 'data-toc-target' ) || '';
		let target: Element | null = null;
		try {
			target = selector ? document.querySelector( selector ) : null;
		} catch ( error ) {
			target = null;
		}
		if ( ! target || target.contains( this ) ) {
			return;
		}
		const sourceBlock = this.closest< HTMLElement >(
			'.wp-block-itmar-markdown-block'
		);
		const scope = document.createElement( 'div' );
		scope.className = 'wp-block-itmar-markdown-block itmar-toc-moved';
		const holder = document.createElement( 'div' );
		holder.className = 'md_block_content';
		holder.appendChild( this );
		scope.appendChild( holder );
		/*
		 * 移し先が design-group のときは、グループの中身（.group_contents）の最後に入れる。
		 * グループの直下に入れると、グループの並び・余白・高さの外になる。
		 */
		const inner = target.matches( '.wp-block-itmar-design-group' )
			? target.querySelector( ':scope > .group_contents' )
			: null;
		( inner || target ).appendChild( scope );

		/*
		 * 移した目次の粘着。CSS の sticky は、入っている箱の中でしか動けない。移し先のグループは、
		 * 並びの中で内容ぶんの高さしか無いことが多く、動く余地が無い。そこで、スクロールに合わせて、
		 * 位置をずらす。画面の上端から、元の sticky と同じ距離を保ち、本文の末尾を越えない。
		 */
		const toc = this.querySelector< HTMLElement >( '.md_toc_sidebar' );
		if ( toc && sourceBlock ) {
			const stickyTop = parseFloat( getComputedStyle( toc ).top ) || 0;
			toc.style.position = 'relative';
			toc.style.top = '0px';
			let timer = 0;
			const follow = () => {
				timer = 0;
				if ( window.innerWidth < 768 ) {
					toc.style.top = '0px';
					return;
				}
				const current = parseFloat( toc.style.top ) || 0;
				const rect = toc.getBoundingClientRect();
				const naturalTop = rect.top + window.scrollY - current;
				const limit =
					sourceBlock.getBoundingClientRect().bottom +
					window.scrollY -
					rect.height -
					naturalTop;
				const wanted = window.scrollY + stickyTop - naturalTop;
				toc.style.top =
					Math.max( 0, Math.min( wanted, Math.max( 0, limit ) ) ) + 'px';
			};
			const schedule = () => {
				if ( ! timer ) timer = window.setTimeout( follow, 16 );
			};
			window.addEventListener( 'scroll', schedule, { passive: true } );
			window.addEventListener( 'resize', schedule );
			window.addEventListener( 'load', schedule );
			schedule();
		}
	} );

	// design-titleの保存属性から目次のジャンプ先IDを復元する
	$( '.wp-block-itmar-markdown-block' ).each( function (
		this: HTMLElement,
		blockIndex: number
	) {
		const markdownBlock = this;
		const $markdownBlock = $( markdownBlock );
		if ( markdownBlock.dataset.itmarMdReady ) {
			return;
		}
		markdownBlock.dataset.itmarMdReady = '1';

		$markdownBlock.find( '.wp-block-itmar-design-title' ).each( function (
			this: HTMLElement
		) {
			const titleElement = this;
			const $title = $( titleElement );
			const $wrap = $title.children( '.itmar-wrap' ).first();
			const serializedAttributes = $title.attr( 'data-attributes' );

			if ( ! $wrap.length || ! serializedAttributes ) {
				return;
			}

			let attributes: TitleDataAttributes;
			try {
				attributes = JSON.parse(
					serializedAttributes
				) as TitleDataAttributes;
			} catch ( error ) {
				return;
			}

			const originalId = attributes.headingID;
			if ( ! originalId ) {
				return;
			}

			let targetId = originalId;
			const existingTarget = document.getElementById( originalId );

			if ( existingTarget && existingTarget !== $wrap[ 0 ] ) {
				// 同じタイトル内に旧IDがあれば、内側のラッパーへ移す
				if (
					existingTarget === titleElement ||
					titleElement.contains( existingTarget )
				) {
					existingTarget.removeAttribute( 'id' );
				} else {
					// 複数のMarkdownブロックでtoc-Nが重複する場合は固有化する
					targetId = `itmar-md-${ blockIndex + 1 }-${ originalId }`;
				}
			}

			$wrap.attr( 'id', targetId );
			$markdownBlock
				.find( '.table-of-contents a[href="#' + originalId + '"]' )
				.attr( 'href', `#${ targetId }` );
		} );
	} );

	//ページ内スムーススクロール
	$( document ).off( 'click.itmarmdtoc' ).on(
		'click.itmarmdtoc',
		'.table-of-contents a[href^="#"]',
		function ( this: HTMLElement, event: Event ) {
			const speed = 500;
			const id = $( this ).attr( 'href' );
			if ( ! id ) {
				return;
			}

			const targetElement =
				id === '#'
					? document.documentElement
					: document.getElementById(
							decodeURIComponent( id.slice( 1 ) )
					  );

			if ( ! targetElement ) {
				return;
			}

			const targetOffset = $( targetElement ).offset();
			if ( ! targetOffset ) {
				return;
			}

			event.preventDefault();

			// 目次が、メニュー（ドロワー）の中にあるときは、移動の前に閉じる。
			// 開いている印は、design-group が付ける aria-expanded
			const menu = ( this as HTMLElement ).closest( '.itmar-wrap[id]' );
			if ( menu ) {
				const opener = document.querySelector< HTMLElement >(
					`[aria-controls="${ menu.id }"][aria-expanded="true"]`
				);
				opener?.click();
			}
			const position = targetOffset.top - ( headerHeight + 50 );
			$( 'body,html' ).animate( { scrollTop: position }, speed, 'linear' );
		}
	);

	//tocのアコーデオン
	const speed = 300;
	$( document ).off( 'click.itmarmdopen' ).on( 'click.itmarmdopen', '.btn_open', function ( this: HTMLElement ) {
		const list = $( this ).parent().next();
		if ( $( this ).hasClass( 'is_open' ) ) {
			list.slideUp( speed );
		} else {
			list.slideDown( speed );
		}

		$( this ).toggleClass( 'is_open' );
	} );

	//タイトル要素が可視領域に入った時の処理
	function findTopElement() {
		var fromTop = $( window ).scrollTop() ?? 0;
		var toBottom = fromTop + ( $( window ).height() ?? window.innerHeight );
		var tocElements = $( '.wp-block-itmar-design-title > .itmar-wrap[id]' );

		var visibleElements = tocElements.filter( function (
			this: HTMLElement
		) {
			var elementOffset = $( this ).offset();
			if ( ! elementOffset ) return false;

			var elementTop = elementOffset.top;
			var elementBottom = elementTop + ( $( this ).outerHeight() ?? 0 );
			return elementTop >= fromTop && elementBottom <= toBottom;
		} );

		var topElement = visibleElements.first();

		if ( topElement.length ) {
			var elementId = topElement.attr( 'id' );
			var anchorElement = $(
				'.md_toc_sidebar a[href="#' + elementId + '"]'
			).parents( 'li' );

			if ( ! anchorElement.length ) return;

			$( '.md_toc_sidebar li' ).removeClass(
				'checked check_prev check_next'
			); //全ての要素からクラスを外す
			anchorElement.addClass( 'checked ready' ); //チェックされた要素
			anchorElement.prevAll( 'li' ).addClass( 'check_prev' ); //それより前の要素
			anchorElement.nextAll( 'li' ).addClass( 'check_next' ); //それより後の要素

			var $parent = anchorElement.closest( 'ul' ); //anchorElementの親要素（ul）を取得
			if ( ! $parent.length ) return;

			// anchorElementと親要素の各辺の位置を取得
			var anchorOffset = anchorElement.offset();
			var parentOffset = $parent.offset();
			if ( ! anchorOffset || ! parentOffset ) return;

			var anchorTop = anchorOffset.top;
			var anchorBottom = anchorTop + ( anchorElement.outerHeight() ?? 0 );
			var parentTop = parentOffset.top;
			var parentBottom = parentTop + ( $parent.innerHeight() ?? 0 );

			// ターゲット要素が親要素の表示範囲をオーバーフローしているかを検査
			if ( anchorTop < parentTop || anchorBottom > parentBottom ) {
				//オーバーフローしていればスクロール
				$parent.animate(
					{ scrollTop: anchorElement.position().top },
					500
				);
			}
		}
	}

	findTopElement();
	$( window ).off( 'scroll.itmarmdtoc' ).on( 'scroll.itmarmdtoc', findTopElement );

	//レスポンシブデザイン
	const reponsiveDesign = () => {
		var element = $( '.md_block_content' );
		//マークダウンブロックのDOM要素がない場合はリターン
		if ( element.length === 0 ) return;

		var currentStyles = element.attr( 'style' );
		//元のデザインをキープ
		var currentStylesObject: Record< string, string > = {};
		if ( currentStyles ) {
			currentStyles.split( ';' ).forEach( function ( style: string ) {
				if ( style.trim() ) {
					var [ property, value ] = style.split( ':' );
					if ( property && value ) {
						currentStylesObject[ property.trim() ] = value.trim();
					}
				}
			} );
		}

		//ビューポートの大きさによってデザインデータを決定
		var viewportWidth = $( window ).width() ?? window.innerWidth;
		var designData: DesignData;

		if ( viewportWidth >= 767 ) {
			designData = element.data( 'default_design' );
		} else {
			designData = element.data( 'mobile_design' );
		}
		var responsiveStyle = generateStyleObject( designData );

		// レスポンシブのスタイルオブジェクトと元のスタイルオブジェクトをマージ
		var mergedStyles = { ...currentStylesObject, ...responsiveStyle };

		element.css( mergedStyles );
	};
	//スタイルオブジェクトの生成関数
	const generateStyleObject = (
		designData: DesignData | undefined
	): Record< string, string > => {
		var styleObject: Record< string, string > = {};
		if ( ! designData ) return styleObject;

		// dimensionDataオブジェクトのプロパティをループ
		Object.keys( designData ).forEach( function ( property: string ) {
			// プロパティの値がオブジェクトの場合
			if ( typeof designData[ property ] === 'object' ) {
				// プロパティのキーをループ
				Object.keys( designData[ property ] ).forEach( function (
					key: string
				) {
					// スタイルプロパティを生成してstyleObjectに追加
					const nestedValue = designData[ property ];
					if ( typeof nestedValue === 'object' ) {
						styleObject[ property + '-' + key ] =
							nestedValue[ key ];
					}
				} );
			}
			// プロパティの値が文字列の場合
			else if ( typeof designData[ property ] === 'string' ) {
				// スタイルプロパティを生成してstyleObjectに追加
				styleObject[ property ] = designData[ property ] as string;
			}
		} );

		return styleObject;
	};
	// 初期読み込み時にreponsiveDesign()を実行
	reponsiveDesign();

	// ウィンドウのリサイズ時にreponsiveDesign()を実行
	$( window ).off( 'resize.itmarmd' ).on( 'resize.itmarmd', reponsiveDesign );

	/*
	 * スマホ用の目次ドロワー。
	 * サイドバーの目次は、PC では本文の横にある。スマホ（767px 以下）では、ボタンで開閉する
	 * ドロワーにして、画面の端に置く。ドロワーは、親に transform などがあっても位置が崩れないよう、
	 * body の直下の入れ物へ移す。目次の CSS は、ブロックの中でしか効かないので、
	 * 同じクラスを持つ入れ物ごと移す（目次を、指定の場所へ移す tocTarget と同じ考え方）。
	 * 画面の幅が PC に戻ったら、元の位置へ戻す。目次を別の場所へ移した（tocTarget）ブロックは、対象にしない。
	 */
	const mobileQuery = window.matchMedia( '(max-width: 767px)' );
	$( '.wp-block-itmar-markdown-block' ).each( function (
		this: HTMLElement
	) {
		const block = this;
		if (
			block.dataset.itmarTocDrawer ||
			block.classList.contains( 'itmar-toc-moved' ) ||
			block.classList.contains( 'itmar-toc-drawer' )
		) {
			return;
		}
		const side = block.querySelector< HTMLElement >(
			':scope > .md_block_content > .side_md_content:not([data-toc-target])'
		);
		if ( ! side || ! side.querySelector( '.md_toc_sidebar' ) ) {
			return;
		}
		block.dataset.itmarTocDrawer = '1';

		// 入れ物（ブロックと同じクラスを持つ）。ボタン・背景・ドロワーを入れる
		const scope = document.createElement( 'div' );
		scope.className = 'wp-block-itmar-markdown-block itmar-toc-drawer';
		const holder = document.createElement( 'div' );
		holder.className = 'md_block_content';
		const backdrop = document.createElement( 'div' );
		backdrop.className = 'itmar-toc-backdrop';
		const toggle = document.createElement( 'button' );
		toggle.type = 'button';
		toggle.className = 'itmar-toc-toggle';
		toggle.setAttribute( 'aria-label', 'Table of Content' );
		toggle.setAttribute( 'aria-expanded', 'false' );
		scope.appendChild( backdrop );
		scope.appendChild( toggle );
		scope.appendChild( holder );

		// 元の位置の目印（PC に戻すとき）
		const placeholder = document.createComment( 'itmar-toc-drawer' );

		const setOpen = ( open: boolean ) => {
			scope.classList.toggle( 'is-open', open );
			toggle.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
		};

		const place = () => {
			if ( mobileQuery.matches ) {
				if ( side.parentNode !== holder ) {
					side.parentNode?.insertBefore( placeholder, side );
					holder.appendChild( side );
				}
				if ( ! scope.isConnected ) {
					document.body.appendChild( scope );
				}
			} else {
				setOpen( false );
				if ( side.parentNode === holder && placeholder.parentNode ) {
					placeholder.parentNode.insertBefore( side, placeholder );
					placeholder.remove();
				}
				scope.remove();
			}
		};

		toggle.addEventListener( 'click', () =>
			setOpen( ! scope.classList.contains( 'is-open' ) )
		);
		backdrop.addEventListener( 'click', () => setOpen( false ) );
		// 目次の項目を選んだら閉じて、見出しへ移動できるようにする
		side.addEventListener( 'click', ( event ) => {
			if ( ( event.target as HTMLElement ).closest( 'a' ) ) {
				setOpen( false );
			}
		} );
		document.addEventListener( 'keydown', ( event ) => {
			if ( event.key === 'Escape' ) {
				setOpen( false );
			}
		} );
		mobileQuery.addEventListener( 'change', place );
		place();
	} );
	};

	start();
	document.addEventListener( 'itmar:content-injected', start );
} );
