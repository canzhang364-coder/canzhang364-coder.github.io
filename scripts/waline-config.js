hexo.extend.filter.register('before_generate', function () {
  hexo.theme.config.waline.requiredMeta = ['nick'];
});