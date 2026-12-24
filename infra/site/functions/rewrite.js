// Viewer request: send www to the apex, then map clean URLs to the files
// Next.js exports.
//   www.gabrielgatbonton.com/about/?a=1 -> 301 https://gabrielgatbonton.com/about/?a=1
//   /about/ and /about -> /about/index.html
//   /favicon.ico       -> unchanged
var APEX = 'gabrielgatbonton.com';

// CloudFront passes the query string parsed, with repeated keys in multiValue.
function queryString(params) {
  var pairs = [];
  Object.keys(params).forEach(function (key) {
    var param = params[key];
    (param.multiValue || [param]).forEach(function (item) {
      pairs.push(key + '=' + item.value);
    });
  });
  return pairs.length ? '?' + pairs.join('&') : '';
}

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var host = request.headers.host;

  if (host && host.value.toLowerCase() === 'www.' + APEX) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: 'https://' + APEX + uri + queryString(request.querystring) },
      },
    };
  }

  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
  } else if (!uri.slice(uri.lastIndexOf('/')).includes('.')) {
    request.uri = uri + '/index.html';
  }

  return request;
}
