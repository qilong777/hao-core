/* eslint-env node */
module.exports = {
  extends: [
    'stylelint-config-standard-scss',
    'stylelint-config-standard-vue/scss',
    'stylelint-config-clean-order',
  ],
  rules: {
    'selector-class-pattern': null,
    'no-empty-source': null,
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['deep', 'root', 'global'],
      },
    ],
    'no-descending-specificity': null,
    'scss/dollar-variable-pattern': null,
    'scss/operator-no-unspaced': null,
    'font-family-no-missing-generic-family-keyword': null,
    'no-duplicate-selectors': null,
    'custom-property-pattern': null,
    'scss/at-mixin-pattern': null,
    'scss/comment-no-empty': null,
    'scss/no-global-function-names': null,
  },
};
