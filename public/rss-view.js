/* RSS 주소를 브라우저로 열었을 때 보이는 안내 화면.
   크롬이 XSLT를 없애면서 rss-styles.xsl이 적용되지 않아 원본 XML이 보이게 됐다.
   XSL 파일의 문구·모양을 그대로 읽어 화면을 만든다(문구는 XSL 파일 한곳에서만 고친다).
   XSLT가 되는 브라우저와 RSS 리더에서는 이 파일이 쓰이지 않는다. */
(function () {
  var H = 'http://www.w3.org/1999/xhtml';
  var X = 'http://www.w3.org/1999/XSL/Transform';

  function field(node, name) {
    for (var i = 0; node && i < node.children.length; i++) {
      if (node.children[i].nodeName === name) return node.children[i].textContent;
    }
    return '';
  }

  // XSL 틀에서 쓰는 것만 처리한다: value-of, for-each, {link}
  function copy(source, target, data) {
    Array.prototype.forEach.call(source.childNodes, function (child) {
      if (child.nodeType === 3) {
        target.appendChild(document.createTextNode(child.nodeValue));
      } else if (child.nodeType !== 1) {
        return;
      } else if (child.namespaceURI === X) {
        var select = child.getAttribute('select');
        if (child.localName === 'value-of') {
          target.appendChild(document.createTextNode(field(data, select)));
        } else if (child.localName === 'for-each') {
          Array.prototype.forEach.call(data.children, function (item) {
            if (item.nodeName === select) copy(child, target, item);
          });
        }
      } else {
        var el = document.createElementNS(H, child.localName);
        Array.prototype.forEach.call(child.attributes, function (a) {
          el.setAttribute(a.name, a.value.replace('{link}', field(data, 'link')));
        });
        copy(child, el, data);
        target.appendChild(el);
      }
    });
  }

  function show() {
    var channel = document.getElementsByTagName('channel')[0];
    var style = '';
    Array.prototype.forEach.call(document.childNodes, function (node) {
      if (node.nodeType === 7 && node.target === 'xml-stylesheet') {
        var match = node.data.match(/href="([^"]+)"/);
        if (match) style = match[1];
      }
    });
    if (!channel || !style) return;

    fetch(style)
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.text();
      })
      .then(function (text) {
        var xsl = new DOMParser().parseFromString(text, 'application/xml');
        var template = xsl.getElementsByTagNameNS(X, 'template')[0];
        var page = document.createElementNS(H, 'div');
        copy(template, page, channel);
        var html = page.querySelector('html');
        if (html) document.replaceChild(html, document.documentElement);
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
