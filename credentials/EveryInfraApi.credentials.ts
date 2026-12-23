import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class EveryInfraApi implements ICredentialType {
	name = 'everyInfraApi';

	displayName = 'EveryInfra API';

	icon: Icon = { light: 'file:../icons/everyinfra.svg', dark: 'file:../icons/everyinfra.dark.svg' };

	documentationUrl = 'https://everyinfra.com/app?ref=d1-r1-sdk-b1';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Buy an instant no-signup API key ($10 USD+) at https://everyinfra.com/en/prepaid?ref=d1-payfirst-n8n-b1 or create one in the console at https://everyinfra.com/app?ref=d1-r1-sdk-b1&ui_locales=en',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.everyinfra.com',
			url: '/api/v1/account',
			method: 'GET',
		},
	};
}
