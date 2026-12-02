import type {Http} from '../shared/index.js';
import {BosObjectClient} from './object.js';
import type {
    CopyObjectOptions,
    GetObjectOptions,
    JsonObjectBody,
    ObjectBody,
    PutObjectOptions,
    UploadFileByMultipartOptions,
} from './object.js';

export interface ListObjectOptions {
    delimiter?: string;
    marker?: string;
    maxKeys?: number;
    prefix?: string;
}

export interface ObjectOwner {
    id: string;
    displayName: string;
}

export interface ObjectContent {
    key: string;
    lastModified: string;
    eTag: string;
    size: number;
    storageClass: 'STANDARD' | 'COLD';
    owner: ObjectOwner;
}

export interface CommonPrefix {
    prefix: string;
}

export interface ListObjectResponse {
    name: string;
    prefix: string;
    delimiter: string;
    commonPrefixes?: CommonPrefix[];
    isTruncated: boolean;
    maxKeys: number;
    marker: string;
    nextMarker: string;
    contents: ObjectContent[];
}

export class BosBucketClient {
    private readonly http: Http;
    private readonly bucketUrl: string;
    private readonly bucketName: string;

    constructor(http: Http, bucketName: string) {
        this.http = http;
        this.bucketUrl = `/v1/${bucketName}`;
        this.bucketName = bucketName;
    }

    withObject(objectKey: string) {
        return new BosObjectClient(this.http, this.bucketName, objectKey);
    }

    async listObjects(options?: ListObjectOptions) {
        const response = await this.http.json<ListObjectResponse>(
            'GET',
            this.bucketUrl,
            {
                params: {
                    delimiter: options?.delimiter,
                    marker: options?.marker,
                    maxKeys: options?.maxKeys,
                    prefix: options?.prefix,
                },
            }
        );
        return response;
    }

    async getObject(key: string) {
        return this.withObject(key).get();
    }

    async getObjectMeta(key: string) {
        return this.withObject(key).getMeta();
    }

    async getObjectAsBlob(key: string) {
        return this.withObject(key).getAsBlob();
    }

    /**
     * @see https://cloud.baidu.com/doc/BOS/s/xkc5pcmcj
     */
    async getObjectAsStream(key: string, options?: GetObjectOptions) {
        return this.withObject(key).getAsStream(options);
    }

    async putObject(key: string, body: ObjectBody, options?: PutObjectOptions) {
        return this.withObject(key).put(body, options);
    }

    async putObjectJson(key: string, body: JsonObjectBody, options?: PutObjectOptions) {
        return this.withObject(key).putJson(body, options);
    }

    async putObjectFromFile(key: string, file: string, options?: PutObjectOptions) {
        return this.withObject(key).putFromFile(file, options);
    }

    async uploadObjectByMultipart(key: string, file: string, options: UploadFileByMultipartOptions) {
        return this.withObject(key).uploadFileByMultipart(file, options);
    }

    async copyObject(key: string, options: CopyObjectOptions) {
        return this.withObject(key).copyFrom(options);
    }

    async deleteObject(key: string) {
        return this.withObject(key).delete();
    }
}
