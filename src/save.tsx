import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';
import TocRender from './TocRender';
import { borderProperty, radiusProperty } from 'itmar-block-packages';
import type { BlockSaveProps, CssProperties } from './types';
import { tocAreaCss, tocTitleCss, tocTitleText } from './tocStyle';

/**
 * @param withDrawer true のとき、スマホ用のドロワーのアイコンと背景を出力する。
 *   ドロワーは廃止した（目次は、移し先のグループのドロワーで出し入れする）。
 *   この形で保存された旧いブロックを、deprecated から検証するためのもの。
 */
export default function save(
	{ attributes }: BlockSaveProps,
	withDrawer = false
) {
	const {
		mdContent,
		blockArray,
		element_style_obj,
		backgroundColor,
		backgroundGradient,
		default_val,
		mobile_val,
		radius_value,
		border_value,
		is_toc,
		toc_set_array,
		tocTarget,
		tocHeaderStyle,
		tocSideStyle,
	} = attributes;

	//タイトルがブロックに含まれているか
	const titles_num = blockArray.filter(
		( attr ) => attr[ 0 ] === 'itmar/design-title'
	).length;

	//単色かグラデーションかの選択
	const bgColor = backgroundColor || backgroundGradient;

	//ブロックのスタイル設定

	const radius_obj = radiusProperty( radius_value );
	const border_obj = borderProperty( border_value );
	const blockStyle: CssProperties = {
		background: bgColor,
		...radius_obj,
		...border_obj,
	};

	return (
		<div { ...useBlockProps.save() }>
			{ titles_num > 0 &&
				is_toc &&
				toc_set_array.includes( 'header' ) && (
					<div
						className="table-of-contents md_toc_header"
						style={ {
							background: bgColor,
							...tocAreaCss( tocHeaderStyle ),
						} }
					>
						<TocRender
							attributes={ blockArray }
							title={ tocTitleText( tocHeaderStyle ) }
							titleStyle={ tocTitleCss( tocHeaderStyle ) }
						/>
					</div>
				) }

			<div
				className="md_block_content"
				style={ blockStyle }
				data-default_design={ JSON.stringify( default_val ) }
				data-mobile_design={ JSON.stringify( mobile_val ) }
			>
				<div className="main_md_content">
					<InnerBlocks.Content />
				</div>

				{ titles_num > 0 &&
					is_toc &&
					toc_set_array.includes( 'sidebar' ) && (
						<div
							className="side_md_content"
							{ ...( tocTarget
								? { 'data-toc-target': tocTarget }
								: {} ) }
						>
							<div
								className="table-of-contents md_toc_sidebar"
								style={
									Object.keys( tocAreaCss( tocSideStyle ) ).length
										? tocAreaCss( tocSideStyle )
										: undefined
								}
							>
								<TocRender
									attributes={ blockArray }
									style={ { background: bgColor } }
									title={ tocTitleText( tocSideStyle ) }
									titleStyle={ tocTitleCss( tocSideStyle ) }
								/>
							</div>
						</div>
					) }

				{ withDrawer && (
					<>
					<div className="drawer_icon" id="itmar_mdBlock_hanberger">
						<div className="drawer_icon_bars">
							<div className="drawer_icon_bar1"></div>
							<div className="drawer_icon_bar2"></div>
							<div className="drawer_icon_bar3"></div>
						</div>
					</div>

					<div
						className="drawer_background"
						id="itmar_mdBlock_drawer_background"
					></div>
					</>
				) }
			</div>
		</div>
	);
}
