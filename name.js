// The name under the icon, in Settings and on notifications. Expo Launch puts its own project name into app.json before it builds, so this sets the name afterwards.
const { withInfoPlist } = require('expo/config-plugins');
module.exports = config => withInfoPlist(config, c => { c.modResults.CFBundleDisplayName = 'Take Up Daily'; return c; });
