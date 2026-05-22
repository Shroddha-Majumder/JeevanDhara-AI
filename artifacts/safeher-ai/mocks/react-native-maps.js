const React = require("react");
const { View } = require("react-native");

const MapView = React.forwardRef(function MapView({ children, style }, ref) {
  return React.createElement(View, { style }, children);
});
MapView.displayName = "MapView";

const Marker = function Marker({ children }) {
  return null;
};
const Circle = function Circle() { return null; };
const Polyline = function Polyline() { return null; };
const Polygon = function Polygon() { return null; };
const Callout = function Callout({ children }) { return React.createElement(View, null, children); };
const Overlay = function Overlay() { return null; };
const Heatmap = function Heatmap() { return null; };
const UrlTile = function UrlTile() { return null; };

module.exports = MapView;
module.exports.default = MapView;
module.exports.Marker = Marker;
module.exports.Circle = Circle;
module.exports.Polyline = Polyline;
module.exports.Polygon = Polygon;
module.exports.Callout = Callout;
module.exports.Overlay = Overlay;
module.exports.Heatmap = Heatmap;
module.exports.UrlTile = UrlTile;
module.exports.PROVIDER_GOOGLE = "google";
module.exports.PROVIDER_DEFAULT = null;
module.exports.AnimatedRegion = class AnimatedRegion {};
module.exports.MapView = MapView;
