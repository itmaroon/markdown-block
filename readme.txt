=== MarkDown Block ===
Contributors:      itmaroon
Tags:              block, markdown, post, blog
Requires at least: 6.4
Tested up to:      7.1
Stable tag:        2.2.0
License:           GPL-2.0-or-later
License URI:       https://www.gnu.org/licenses/gpl-2.0.html
Requires PHP:      8.2

This block converts Markdown documents into blocks for styling web pages.

== Description ==

This block has the function of editing Markdown documents using SimpleMDE, and by parsing Markdown documents using marked, it can assign specific blocks to the converted HTML elements.
This function allows users to customize Markdown documents using the styling functions of the corresponding blocks, allowing for a wide range of styling.
The following are the blocks that are applied when Markdown documents are parsed into HTML elements.

1. H element: itmar/design-title
2. P element: core/paragraph
3. PRE element: itmar/code-highlight
4. IMG element: core/image
5. BLOCKQUOTE element: core/quote
6. LI element: core/list
7. TABLE element: core/table

The H element is also generated as a table of contents, and has the function of displaying nested items according to level.
This plugin does not require any external resources (all scripts and styles are included locally)

== Related Links ==

* [markdown-block:Github](https://github.com/itmaroon/markdown-block)
* [block-class-package:GitHub](https://github.com/itmaroon/block-class-package)  
* [block-class-package:Packagist](https://packagist.org/packages/itmar/block-class-package) 
* [itmar-block-packages:npm](https://www.npmjs.com/package/itmar-block-packages)  
* [itmar-block-packages:GitHub](https://github.com/itmaroon/itmar-block-packages)

== Installation ==

1. From the WP admin panel, click “Plugins” -> “Add new”.
2. In the browser input box, type “Markdown Block”.
3. Select the “Markdown Block” plugin and click “Install”.
4. Activate the plugin.

OR…

1. Download the plugin from this page.
2. Save the .zip file to a location on your computer.
3. Open the WP admin panel, and click “Plugins” -> “Add new”.
4. Click “upload”.. then browse to the .zip file downloaded from this page.
5. Click “Install”.. and then “Activate plugin”.

== Frequently Asked Questions ==



== Screenshots ==
1. On the left is the Markdown document editing area, and on the right is the preview after styling and the block editing area.
2. HTML element style management and table of contents settings screen
3. Front-end display including table of contents
4. Front-end display with top table of contents open
5. Responsive design
6. Responsive design with table of contents open

== Changelog ==
= 2.2.0 =
- Added: on narrow screens (767px or less) the sidebar table of contents opens from a round button at the lower left, as a drawer that slides in from the left. Tap the button, the background or an item, or press Esc, to close it. On wider screens the table of contents stays beside the text. The button uses the theme color --itmar-accent-1.
- Improved: rebuilt with the latest shared packages (itmar-block-packages 3.4.0). No configuration changes are required.
- Compatibility: the button and the drawer are made in the browser, so blocks that are already saved are not affected and no post needs to be saved again. A table of contents moved with "Place sidebar TOC in" keeps working as before.

= 2.1.0 =
- Rebuilt with the latest shared packages; colors read the `--itmar-*` role variables.

= 2.0.2 =
- Composer component fixed.

= 2.0.1 =
- Converted JavaScript to TypeScript.

= 1.1.0 =
- Regarding the method of loading composer components, a mechanism has been introduced that does not conflict with other plugins. Accordingly, the composer components have been updated.
- Operation check with WordPress 6.8

= 1.0.0 =
* Release

== Upgrade Notice ==
= 2.2.0 =
Rebuilt with the latest shared packages. No configuration changes are required.

= 2.1.0 =
Rebuilt with the latest shared packages; colors follow the active theme. No configuration changes are required.

== Arbitrary section ==
1. PHP class management is now done using Composer.  
[GitHub](https://github.com/itmaroon/block-class-package)  
[Packagist](https://packagist.org/packages/itmar/block-class-package)
 
2. I decided to make functions and components common to other plugins into npm packages, and install and use them from npm.  
[npm](https://www.npmjs.com/package/itmar-block-packages)  
[GitHub](https://github.com/itmaroon/itmar-block-packages)

== External services ==  
1. This plugin uses EasyMDE to implement the editing function of Markdown documents. This is an open source JavaScript library provided under the MIT license.
[EasyMDE LICENSE](https://github.com/Ionaru/easy-markdown-editor/blob/master/LICENSE)
EasyMDE comes with a spell check feature.   
When using this feature, it will try to load an external file (en_US.aff / en_US.dic) from a CDN. To avoid this, this plugin sets spellChecker: false, when instantiating EasyMDE, so that the external file will not be loaded.
2. This plugin uses marked to parse Markdown documents and convert them to HTML elements. This is an open source JavaScript library provided under the MIT license.
[marked LICENSE](https://github.com/markedjs/marked/blob/master/LICENSE.md)