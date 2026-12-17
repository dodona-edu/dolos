require 'test_helper'

class AnalyzeDatasetJobTest < ActiveJob::TestCase
  setup do
    @report = create(:report)
  end

  test 'run analyze dataset job' do
    AnalyzeDatasetJob.perform_now(@report)
    assert_empty @report.stderr
    assert_nil @report.error
    assert_equal 'finished', @report.status
    assert @report.all_files_present?
  end

  test 'should detect programming language' do
    assert_nil @report.dataset.programming_language

    AnalyzeDatasetJob.perform_now(@report)

    assert_equal 'Javascript', @report.reload.dataset.programming_language
  end

  test 'should have correct report name' do
    assert_nil @report.dataset.programming_language

    AnalyzeDatasetJob.perform_now(@report)

    metadata_name = CSV.parse(@report.reload.metadata.download).filter_map { |k, v, _| v if k == 'reportName' }.first
    assert_equal @report.dataset.name, metadata_name
  end

  test 'should accept a report name that starts with a hyphen' do
    @report.dataset.update(name: '-week 3')

    AnalyzeDatasetJob.perform_now(@report)

    assert_equal 'finished', @report.status
    metadata_name = CSV.parse(@report.reload.metadata.download).filter_map { |k, v, _| v if k == 'reportName' }.first
    assert_equal '-week 3', metadata_name
  end

  test 'should not overwrite programming language' do
    @report.dataset.update(programming_language: 'python')

    AnalyzeDatasetJob.perform_now(@report)

    assert_equal 'python', @report.reload.dataset.programming_language
  end

  test 'should store stderr of a failed run' do
    @report.dataset.update(programming_language: 'unknown-language')

    AnalyzeDatasetJob.perform_now(@report)

    assert_equal 'failed', @report.status
    assert_match(/unknown-language/, @report.stderr)
  end
end
