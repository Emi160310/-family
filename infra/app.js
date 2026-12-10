#!/usr/bin/env node
const cdk = require("aws-cdk-lib");
const cloudfront = require("aws-cdk-lib/aws-cloudfront");
const origins = require("aws-cdk-lib/aws-cloudfront-origins");
const s3 = require("aws-cdk-lib/aws-s3");

const STACK_NAME = "student-2404496-cooking-app";
const ACCOUNT = "897722665268";
const REGION = "ap-northeast-1";
const PERMISSIONS_BOUNDARY = "student-role-boundary";

class CookingAppHostingStack extends cdk.Stack {
  constructor(scope, id, props) {
    super(scope, id, props);

    const siteBucket = new s3.Bucket(this, "SiteBucket", {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const distribution = new cloudfront.Distribution(this, "SiteDistribution", {
      defaultRootObject: "index.html",
      priceClass: cloudfront.PriceClass.PRICE_CLASS_200,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        compress: true,
      },
    });

    new cdk.CfnOutput(this, "SiteUrl", {
      value: `https://${distribution.distributionDomainName}`,
    });
    new cdk.CfnOutput(this, "SiteBucketName", {
      value: siteBucket.bucketName,
    });
    new cdk.CfnOutput(this, "DistributionId", {
      value: distribution.distributionId,
    });
  }
}

const app = new cdk.App();
new CookingAppHostingStack(app, STACK_NAME, {
  description: "HTTPS static hosting for the Cooking App prototype",
  stackName: STACK_NAME,
  synthesizer: new cdk.CliCredentialsStackSynthesizer(),
  permissionsBoundary: cdk.PermissionsBoundary.fromName(PERMISSIONS_BOUNDARY),
  env: {
    account: ACCOUNT,
    region: REGION,
  },
});
